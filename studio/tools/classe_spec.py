# Outils communs aux fiches de montage « Classe sociale » (make_spec.py de chaque job).
#   from classe_spec import Job ; j = Job(__file__) ; j.scene(...) ; j.save()
import json, os
floorY = lambda l: 1880 - (l - 0.5) * (1730 / 7)
class Job:
    def __init__(self, f):
        self.D = os.path.dirname(os.path.abspath(f))
        self.words = json.load(open(f'{self.D}/words.json'))
        meta = json.load(open(f'{self.D}/job.json'))
        self.audio, self.dur, self.lang = meta['audio'], meta['duration'], meta['lang']
        self.W = [w['s'] - 0.01 for w in self.words]   # repère = début du mot n° i
        self.sc = []
    def scene(self, t0, t1, set_, **kw):
        self.sc.append(dict(t0=round(t0, 3), t1=round(t1, 3), set=set_, **kw))
    def save(self):
        spec = dict(audio=self.audio, duration=self.dur, words=self.words, scenes=self.sc, lang=self.lang)
        json.dump(spec, open(f'{self.D}/spec.json', 'w'), ensure_ascii=False, indent=1)
        lens = [s['t1'] - s['t0'] for s in self.sc]
        print(f'{len(self.sc)} plans, moyenne {sum(lens)/len(lens):.1f}s, min {min(lens):.1f}s, max {max(lens):.1f}s')
