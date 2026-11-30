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
# A sentence that says the suit LACKS a feature is not a mention of it (Mark 5: "lacking ... flight capability").
NEGATION = r'\b(?:lack(?:s|ed|ing)?|without|cannot|unable)\b'
# Matches checked by hand against the cached page and rejected, with the reason. Keyed by (mark, feature).
REJECTED = {
    ('44', 'Flight / propulsion'): 'the thruster belongs to the Veronica drop pod, not the Hulkbuster suit',
}
with (DATA/'processed/armors_all.csv').open(encoding='utf-8') as f:
    armors = list(csv.DictReader(f))
raw = json.loads((DATA/'raw/marvel_fandom/iron_man_armor_pages.json').read_text(encoding='utf-8'))
pages = {p['title']: p['wikitext'] for p in raw['pages']}
rows = []
for a in armors:
    if a['universe'] != 'MCU' or not a['mark']: continue
    text = pages.get(a['id'], '')
    section = re.search(r'^==\s*(?:Capabilities|Powers and Abilities)\s*==\s*(.*?)(?=^==[^=]|^\|\s*\w+\s*=|\Z)', text, re.M|re.S|re.I)
    if not section: continue
    clean = re.sub(r'\{\{[^{}]*\}\}', '', section[1])
    clean = re.sub(r'\[\[(?:[^\]|]+\|)?([^\]]+)\]\]', r'\1', clean)
    clean = re.sub(r"'{2,}", '', clean)                 # wiki bold/italic quotes
    clean = re.sub(r'^\s*\*+\s*', '', clean, flags=re.M)  # wiki bullet markers
    for feature, pattern in patterns.items():
        if (a['mark'], feature) in REJECTED: continue
        for sentence in re.split(r'(?<=[!?])\s+|(?<=\.)\s+(?=[A-Z])|\n+', clean):
            if re.search(pattern, sentence, re.I) and len(sentence.strip()) > 12 and not re.search(NEGATION, sentence, re.I):
                rows.append(dict(mark=a['mark'], feature=feature, excerpt=sentence.strip()[:600], url=a['source_url'], fetched=raw['fetched'])); break
with (DATA/'processed/armor_evidence.csv').open('w', newline='', encoding='utf-8') as f:
    w=csv.DictWriter(f, fieldnames=['mark','feature','excerpt','url','fetched'], lineterminator='\n'); w.writeheader(); w.writerows(rows)
print(f'{len(rows)} secondary-source matches across {len(set(r["mark"] for r in rows))} suits')
