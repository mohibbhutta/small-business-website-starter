"""Dependency-free HTML checks for local links, form labels and asset references."""
from html.parser import HTMLParser
from pathlib import Path

root = Path(__file__).resolve().parent

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.refs=[]; self.labels=[]; self.inputs=[]; self.assets=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        if tag=='a' and a.get('href','').startswith('#'): self.refs.append(a['href'][1:])
        if tag=='label' and 'for' in a: self.labels.append(a['for'])
        if tag in ('input','textarea','select'): self.inputs.append(a.get('id'))
        if tag in ('script','link') and ('src' in a or 'href' in a): self.assets.append(a.get('src',a.get('href')))

p=Page(); p.feed((root/'index.html').read_text())
assert len(p.ids)==len(set(p.ids)), 'Duplicate IDs'
assert set(p.refs)<=set(p.ids), f'Broken anchors: {set(p.refs)-set(p.ids)}'
assert set(p.inputs)<=set(p.labels), f'Missing labels: {set(p.inputs)-set(p.labels)}'
assert all(not x.startswith(('http:','https:','//')) and (root/x).is_file() for x in p.assets), 'External or missing assets'
assert 'draft-panel' in p.ids and 'form-status' in p.ids
print(f'PASS: {len(p.ids)} unique IDs, {len(p.refs)} internal links, {len(p.inputs)} labeled form controls, {len(p.assets)} local assets')
