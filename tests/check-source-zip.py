#!/usr/bin/env python3
"""Verify a local release ZIP against a commit without extracting it or using credentials."""
import argparse
from pathlib import Path
import stat
import subprocess
from zipfile import BadZipFile, ZipFile

ROOT = Path(__file__).resolve().parents[1]


def git(*args):
    return subprocess.run(['git', '-C', str(ROOT), *args], check=True, stdout=subprocess.PIPE).stdout


def manifest(revision):
    result = {}
    for entry in git('ls-tree', '-rz', revision).split(b'\0'):
        if not entry:
            continue
        header, name = entry.split(b'\t', 1)
        mode, kind, object_id = header.decode('ascii').split(' ')
        if kind != 'blob' or mode not in ('100644', '100755'):
            raise ValueError('This release check expects regular tracked files only.')
        result[name.decode('utf-8')] = (mode == '100755', object_id)
    if not result:
        raise ValueError('The release commit has no files.')
    return result


def compare(archive, entries, read_blob):
    parents = {parent.as_posix() for name in entries for parent in Path(name).parents if parent != Path('.')}
    seen = set()
    prefix = None
    with ZipFile(archive) as z:
        for item in z.infolist():
            name = item.orig_filename
            folder = item.is_dir()
            parts = (name[:-1] if folder else name).split('/')
            if any(part in ('', '.', '..') for part in parts) or '\\' in name or '\0' in name or ':' in name:
                raise ValueError('ZIP has an invalid path.')
            if prefix is None:
                prefix = parts[0]
            if prefix != parts[0]:
                raise ValueError('ZIP has more than one top-level folder.')
            relative = '/'.join(parts[1:])
            if relative in seen:
                raise ValueError('ZIP repeats a path.')
            seen.add(relative)
            mode = item.external_attr >> 16 if item.create_system == 3 else 0
            if folder:
                if stat.S_IFMT(mode) not in (0, stat.S_IFDIR):
                    raise ValueError('ZIP did not preserve a regular folder.')
                if relative and relative not in parents:
                    raise ValueError('ZIP has an untracked folder.')
                continue
            if relative not in entries:
                raise ValueError('ZIP has an untracked file.')
            executable, blob = entries[relative]
            if stat.S_IFMT(mode) not in (0, stat.S_IFREG) or bool(mode & 0o111) != executable:
                raise ValueError('ZIP did not preserve a regular file or its executable flag.')
            contents = read_blob(blob)
            if item.file_size != len(contents) or z.read(item) != contents:
                raise ValueError('ZIP content does not match a tracked file.')
    if entries.keys() - seen:
        raise ValueError('ZIP is missing one or more tracked files.')
    return len(entries)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('revision', nargs='?', default='HEAD')
    args = parser.parse_args()
    try:
        revision = git('rev-parse', '--verify', '--end-of-options', args.revision + '^{commit}').decode('ascii').strip()
        count = compare(args.archive, manifest(revision), lambda object_id: git('cat-file', 'blob', object_id))
    except (ValueError, BadZipFile, OSError, subprocess.CalledProcessError, RuntimeError) as error:
        parser.exit(1, f'Check failed: {error}\n')
    print(f'{count} files and executable flags match {revision}. No ZIP files were extracted.')


if __name__ == '__main__':
    main()
