"""Check Git-tracked artifacts and obvious secret patterns; emit no content."""
from pathlib import Path
import json
import re
import subprocess

BINARY_EXTENSIONS={'.pdf','.xlsx','.xls','.pptx','.png','.jpg','.jpeg','.webp','.tif','.tiff','.heic','.bmp','.gif','.pem','.key','.p12','.pfx'}
SECRET_PATTERN=re.compile(rb'(?im)^\s*(?:API_KEY|ACCESS_TOKEN|SECRET_KEY|PASSWORD)\s*=\s*[\'"][^\'"\r\n]{12,}[\'"]|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}|\bsk-[A-Za-z0-9]{32,}')


def tracked_violations(root):
    root=Path(root).resolve()
    entries=subprocess.check_output(['git','-C',str(root),'ls-files','--stage','-z']).decode().split('\0')
    violations=[]
    for entry in filter(None,entries):
        details,name=entry.split('\t',1)
        mode,blob,stage=details.split()
        path=Path(name); full=root/path
        reason=None
        if path.suffix.lower() in BINARY_EXTENSIONS: reason='restricted_binary'
        elif path.parts[0]=='data' and path.name!='.gitkeep': reason='restricted_data_artifact'
        elif (path.name=='.env' or path.name.startswith('.env.')) and path.name!='.env.example': reason='secret_file'
        elif path.name in {'.npmrc','.netrc','credentials.json','id_rsa','id_ed25519'} or path.name.startswith('service-account'): reason='secret_file'
        elif mode=='120000' or full.is_symlink(): reason='tracked_symlink_requires_review'
        elif stage!='0': reason='unmerged_index_requires_review'
        elif SECRET_PATTERN.search(subprocess.check_output(['git','-C',str(root),'cat-file','blob',blob])):
            reason='potential_secret'
        elif full.is_file() and SECRET_PATTERN.search(full.read_bytes()): reason='potential_secret'
        if reason: violations.append({'path':name,'code':reason})
    return violations


if __name__=='__main__':
    violations=tracked_violations(Path(__file__).resolve().parents[1])
    print(json.dumps({'status':'fail' if violations else 'pass','violations':violations}))
    raise SystemExit(bool(violations))
