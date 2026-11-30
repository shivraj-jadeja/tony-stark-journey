"""Extract reviewable secondary-source mentions from cached armor capability sections."""
import csv, json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
patterns = {
 'Flight / propulsion': r'\b(?:flight|thrusters?|propulsion|jetpack|rocket booster)\b',
 'AI interface': r'J\.A\.R\.V\.I\.S\.|F\.R\.I\.D\.A\.Y\.|\bAI interface\b',
 'Nanotechnology': r'\b(?:nanotechnology|nano-armor|nanotech|nanites|nanobots)\b',
 'Stealth': r'\b(?:stealth|chameleon)\b', 'Rescue': r'\brescue\b',
 'Remote / modular': r'\b(?:remote piloting|prehensile|modular|detach)\b'}
with (DATA/'processed/armors_all.csv').open() as f:
    armors = list(csv.DictReader(f))
raw = json.loads((DATA/'raw/marvel_fandom/iron_man_armor_pages.json').read_text())
pages = {p['title']: p['wikitext'] for p in raw['pages']}
rows = []
for a in armors:
    if a['universe'] != 'MCU' or not a['mark']: continue
    text = pages.get(a['id'], '')
    section = re.search(r'^==\s*(?:Capabilities|Powers and Abilities)\s*==\s*(.*?)(?=^==[^=]|^\|\s*\w+\s*=|\Z)', text, re.M|re.S|re.I)
    if not section: continue
    clean = re.sub(r'\{\{[^{}]*\}\}', '', section[1])
    clean = re.sub(r'\[\[(?:[^\]|]+\|)?([^\]]+)\]\]', r'\1', clean)
    for feature, pattern in patterns.items():
        for sentence in re.split(r'(?<=[!?])\s+|(?<=\.)\s+(?=[A-Z])|\n+', clean):
            if re.search(pattern, sentence, re.I) and len(sentence.strip()) > 12:
                rows.append(dict(mark=a['mark'], feature=feature, excerpt=sentence.strip()[:600], url=a['source_url'], fetched=raw['fetched'])); break
with (DATA/'processed/armor_evidence.csv').open('w', newline='') as f:
    w=csv.DictWriter(f, fieldnames=['mark','feature','excerpt','url','fetched'], lineterminator='\n'); w.writeheader(); w.writerows(rows)
print(f'{len(rows)} secondary-source matches across {len(set(r["mark"] for r in rows))} suits')
