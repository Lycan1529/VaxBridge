"""Check Git-tracked artifacts and obvious secret patterns; emit no content."""
from pathlib import Path
import json
import hashlib
import re
import subprocess

BINARY_EXTENSIONS={'.pdf','.xlsx','.xls','.pptx','.png','.jpg','.jpeg','.webp','.tif','.tiff','.heic','.bmp','.gif','.pem','.key','.p12','.pfx'}
# User-approved public marketing asset; exact bytes only, never source/booklet images.
# Application screenshots approved by the team lead (05.12.2026): synthetic data only, exact bytes.
APPROVED_PUBLIC_ASSETS={
    'docs/assets/vaxbridge-hero-banner.png':'2e1154b7f5baeb861dda0952d6a60de4f7609934cf48cde4d79926e8d0d20173',
    'docs/screenshots/01-homepage-dark.png':'8e30b6f73a9d95892b01cb17df08f7d029a8cd612b2fe5fb426b3c533cb30dbc',
    'docs/screenshots/02-homepage-light.png':'982524109731ccba299ae384d4000e1ac7d81a9fc4dc40c059eb1822c50abd2a',
    'docs/screenshots/03-vaccination-booklet-scan.png':'82e19138ac473c4dbef7964a64a99397c61184318745fc3f45fde1b3ecd0a551',
    'docs/screenshots/04-vaccination-timeline.png':'78e6e1cac925da49ea2d6f9982374e59550444b1a3e90513ebd8b96bf6404cb6',
    'docs/screenshots/05-pharmacist-copilot.png':'5d98eacbb5e4621eb49f0f3257c8de501322f436ea3daabc5e11d83ead79a7b2',
    'docs/screenshots/06-patient-explainer.png':'8797096008fde6846850719d49e4fd7df8f76235646516cf4ea111f62d66782c',
    'docs/screenshots/07-future-vision.png':'a0c7fdede0db886867b5073252e73ba5e2cb3d5cb1f65ff03c0afe227ce1d21a',
    'docs/screenshots/08-ipad-workspace.png':'675c0a239a2f9e4517201d8023e7d53a06e2c043ca16ce42d93fb254ab2c5889',
}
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
        blob_bytes=subprocess.check_output(['git','-C',str(root),'cat-file','blob',blob])
        approved_hash=APPROVED_PUBLIC_ASSETS.get(name)
        approved_asset=mode=='100644' and not full.is_symlink() and approved_hash is not None and hashlib.sha256(blob_bytes).hexdigest()==approved_hash and (not full.is_file() or hashlib.sha256(full.read_bytes()).hexdigest()==approved_hash)
        if path.suffix.lower() in BINARY_EXTENSIONS and not approved_asset: reason='restricted_binary'
        elif path.parts[0]=='data' and path.name!='.gitkeep': reason='restricted_data_artifact'
        elif (path.name=='.env' or path.name.startswith('.env.')) and path.name!='.env.example': reason='secret_file'
        elif path.name in {'.npmrc','.netrc','credentials.json','id_rsa','id_ed25519'} or path.name.startswith('service-account'): reason='secret_file'
        elif mode=='120000' or full.is_symlink(): reason='tracked_symlink_requires_review'
        elif stage!='0': reason='unmerged_index_requires_review'
        elif SECRET_PATTERN.search(blob_bytes):
            reason='potential_secret'
        elif full.is_file() and SECRET_PATTERN.search(full.read_bytes()): reason='potential_secret'
        if reason: violations.append({'path':name,'code':reason})
    return violations


if __name__=='__main__':
    violations=tracked_violations(Path(__file__).resolve().parents[1])
    print(json.dumps({'status':'fail' if violations else 'pass','violations':violations}))
    raise SystemExit(bool(violations))
