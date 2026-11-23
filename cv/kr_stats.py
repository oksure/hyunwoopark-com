#!/usr/bin/env python3
"""Counts for the Korean CV 'Publications' box, from the shared records (citations come from Google Scholar)."""
import json, re
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / 'src' / 'data'
DOMESTIC = ('Journal of Navigation and Port Research',)
CS_TOP = re.compile(r'\b(CHI|NeurIPS|ICML|KDD|AAAI|EMNLP|UIST|ICDM)\b|Human Factors in Computing')

def tags(item):
  top = item.get('top') or []
  return {top} if isinstance(top, str) else set(top)

def stats(data=DATA):
  pubs = json.loads((data / 'pubs.json').read_text())['items']
  procs = json.loads((data / 'procs.json').read_text())['items']
  cs = [x for x in procs if x.get('recordType') != 'presentation' and CS_TOP.search(x['proceedings'])]
  return {
    'journal': len(pubs),
    'international': sum(1 for x in pubs if x['journal'] not in DOMESTIC),
    'utd_ft': sum(1 for x in pubs if tags(x) & {'utd24', 'ft50'}),
    'abs': sum(1 for x in pubs if any(t.startswith('abs') for t in tags(x))),
    'cs_top': len(cs),
  }

if __name__ == '__main__':
  for k, v in stats().items(): print(f'{k}\t{v}')
