"""Package two real browser builds for manual installation. Never generates stub builds."""

import argparse
import fnmatch
import hashlib
import json
import re
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SITE = ROOT / 'packages/clearwick-site'


def inspect_build(folder: Path, browser: str) -> tuple[dict, list[Path]]:
    folder = folder.resolve(strict=True)
    manifest = json.loads((folder / 'manifest.json').read_text(encoding='utf-8'))
    if manifest.get('name') != 'Sentencekeep' or manifest.get('manifest_version') != 3:
        raise ValueError(f'{browser}: expected a production Sentencekeep MV3 build')
    if not re.fullmatch(r'\d+\.\d+\.\d+(?:\.\d+)?', manifest.get('version', '')):
        raise ValueError('Invalid extension version')
    background = manifest.get('background', {})
    if browser == 'chrome' and (not background.get('service_worker') or background.get('scripts')):
        raise ValueError('Chrome build requires a service worker, not background scripts')
    if browser == 'firefox':
        gecko = manifest.get('browser_specific_settings', {}).get('gecko', {})
        if gecko.get('id') != '{91696439-95cf-4b78-81e5-29ff7fa9846d}':
            raise ValueError('Firefox build must have our independent add-on ID')
        if not background.get('scripts') or background.get('service_worker'):
            raise ValueError('Firefox build requires background scripts, not a service worker')
    files = []
    for file in sorted(folder.rglob('*')):
        if file.is_symlink():
            raise ValueError(f'Symlink in build: {file}')
        if not file.is_file():
            continue
        if file.name.startswith('.env') or file.suffix in {'.pem', '.key', '.pfx'}:
            raise ValueError(f'Credential-like file in build: {file.name}')
        if file.suffix != '.map':
            files.append(file)
    for name in ['harper_wasm_bg.wasm', 'harper_wasm_slim_bg.wasm']:
        binaries = [file for file in files if file.name == name]
        if not binaries or any(file.read_bytes()[:4] != b'\x00asm' for file in binaries):
            raise ValueError(f'{browser}: missing or invalid {name}')
    paths = {file.relative_to(folder).as_posix() for file in files}
    references = list(background.get('scripts', []))
    if background.get('service_worker'):
        references.append(background['service_worker'])
    references += [path for script in manifest.get('content_scripts', []) for path in script.get('js', [])]
    references += list(manifest.get('icons', {}).values())
    references += [manifest['options_page'], manifest['action']['default_popup']]
    for reference in references:
        if reference not in paths:
            raise ValueError(f'{browser}: missing manifest resource {reference}')
    for group in manifest.get('web_accessible_resources', []):
        for resource in group.get('resources', []):
            if not any(fnmatch.fnmatchcase(path, resource) for path in paths):
                raise ValueError(f'{browser}: missing web-accessible resource {resource}')
    for name in ['harper_wasm_bg.wasm', 'harper_wasm_slim_bg.wasm']:
        if f'wasm/{name}' not in paths:
            raise ValueError(f'{browser}: missing runtime WASM path wasm/{name}')
    return manifest, files


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--chrome-build', required=True, type=Path)
    parser.add_argument('--firefox-build', required=True, type=Path)
    parser.add_argument('--license-inventory', required=True, type=Path,
                        help='pnpm --filter chrome-plugin... licenses list --prod --json output')
    parser.add_argument('--bundled-inventory', required=True, type=Path,
                        help='Full pnpm license inventory, including bundled harper.js development dependencies')
    parser.add_argument('--cargo-metadata', required=True, type=Path)
    parser.add_argument('--cargo-tree', required=True, type=Path)
    args = parser.parse_args()
    builds = [(browser, folder.resolve(), *inspect_build(folder, browser))
              for browser, folder in [('chrome', args.chrome_build), ('firefox', args.firefox_build)]]
    if builds[0][2]['version'] != builds[1][2]['version']:
        raise ValueError('Browser build versions must match')
    inventory = json.loads(args.license_inventory.read_text(encoding='utf-8-sig'))
    complete = json.loads(args.bundled_inventory.read_text(encoding='utf-8-sig'))
    existing = {package['name'] for packages in inventory.values() for package in packages}
    pending = ['p-lazy', 'p-memoize']
    while pending:
        name = pending.pop()
        if name in existing:
            continue
        matches = [(license_name, package) for license_name, packages in complete.items()
                   for package in packages if package['name'] == name]
        if not matches:
            raise ValueError(f'Missing bundled runtime dependency notices: {name}')
        existing.add(name)
        for license_name, package in matches:
            inventory.setdefault(license_name, []).append(package)
            for folder in package['paths']:
                metadata = json.loads((Path(folder) / 'package.json').read_text(encoding='utf-8'))
                pending.extend(metadata.get('dependencies', {}))
    notices = ['Third-party notices for the installed extension dependency graph.\n'
               'Some dependencies may be removed by bundling. Original notices follow.\n']
    for license_name, packages in sorted(inventory.items()):
        for dependency in packages:
            notices.append(f"\n=== {dependency['name']} {', '.join(dependency['versions'])} ({license_name}) ===\n")
            found = False
            for folder in dependency['paths']:
                for file in sorted(Path(folder).iterdir()):
                    if file.is_file() and file.name.lower().startswith(('license', 'licence', 'copying', 'notice')):
                        notices.append(file.read_text(encoding='utf-8', errors='replace'))
                        found = True
            if not found:
                notices.append(json.dumps({key: value for key, value in dependency.items()
                                           if key != 'paths'}, indent=2))
                readmes = [file for folder in dependency['paths'] for file in Path(folder).iterdir()
                           if file.is_file() and file.name.lower().startswith('readme')]
                if not readmes:
                    raise ValueError(f"Missing notices and README for {dependency['name']}")
                for file in readmes:
                    notices.append(file.read_text(encoding='utf-8', errors='replace'))
                print(f"README/metadata notices retained: {dependency['name']}")
    cargo = json.loads(args.cargo_metadata.read_text(encoding='utf-8-sig'))
    compiled = set()
    for line in args.cargo_tree.read_text(encoding='utf-8-sig').splitlines():
        match = re.match(r'(\S+) v(\S+)', line)
        if match:
            compiled.add(match.groups())
    for dependency in sorted(cargo['packages'], key=lambda package: (package['name'], package['version'])):
        if dependency['source'] is None or (dependency['name'], dependency['version']) not in compiled:
            continue
        notices.append(f"\n=== Rust: {dependency['name']} {dependency['version']} ({dependency['license']}) ===\n")
        notices.append(json.dumps({key: dependency.get(key) for key in
                                  ['authors', 'repository', 'license', 'description']}, indent=2))
        folder = Path(dependency['manifest_path']).parent
        files = [file for file in sorted(folder.iterdir()) if file.is_file() and
                 file.name.lower().startswith(('license', 'licence', 'copying', 'notice', 'copyright'))]
        if not files:
            files = [file for file in sorted(folder.iterdir()) if file.is_file() and
                     file.name.lower().startswith('readme')]
        if not files:
            raise ValueError(f"Missing notices for Rust package {dependency['name']}")
        for file in files:
            notices.append(file.read_text(encoding='utf-8', errors='replace'))
    third_party = '\n'.join(notices)
    output = SITE / 'static/downloads'
    output.mkdir(parents=True, exist_ok=True)
    releases = []
    with tempfile.TemporaryDirectory(prefix='sentencekeep-package-') as temporary:
        staged = []
        for browser, folder, manifest, files in builds:
            name = f'sentencekeep-{browser}-{manifest["version"]}.zip'
            archive = Path(temporary) / name
            with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as package:
                for file in files:
                    package.write(file, file.relative_to(folder).as_posix())
                for notice in ['LICENSE', 'NOTICE']:
                    if notice not in {file.relative_to(folder).as_posix() for file in files}:
                        package.write(ROOT / notice, notice)
                package.writestr('THIRD-PARTY-NOTICES.txt', third_party)
                package.writestr('FORK-CHANGES.txt',
                                 'Sentencekeep is a modified Harper fork by Vedant Mahajan.\n'
                                 'Not affiliated with Automattic. Upstream: https://github.com/Automattic/harper\n'
                                 'Changes include branding, independent Firefox ID, editor discovery and focus handling,\n'
                                 'search-input exclusion, an optional direct-question rule, and a full/slim WASM build fix.\n'
                                 'Internal package names and retained Harper service integrations are disclosed on the website.\n')
            with zipfile.ZipFile(archive) as package:
                if package.testzip() is not None:
                    raise ValueError('Archive integrity check failed')
            data = archive.read_bytes()
            releases.append(dict(browser=browser, version=manifest['version'], file=name,
                                 bytes=len(data), sha256=hashlib.sha256(data).hexdigest()))
            staged.append((name, data))
        for name, data in staged:
            (output / name).write_bytes(data)
        index = output / 'releases.json'
        index.with_suffix('.tmp').write_text(json.dumps(releases, indent=2) + '\n', encoding='utf-8')
        index.with_suffix('.tmp').replace(index)
    print(json.dumps(releases, indent=2))


if __name__ == '__main__':
    main()
