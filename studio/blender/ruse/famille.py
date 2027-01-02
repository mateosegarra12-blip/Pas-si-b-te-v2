"""Nouveaux visages de base (soldat vedette à trois âges, épouse, enfants), fabriqués par civils.py : python famille.py <cache> heros|papa|papy|epouse|fils|fille"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
V_ = (('head/head-oval', .5), ('head/head-square', .35), ('chin/chin-width-incr', .3), ('nose/nose-hump-incr', .35), ('chin/chin-prominent-incr', .3))      # le visage du soldat vedette
FAMILLE = dict(
  heros=dict(age=.53, muscle=.62, weight=.45, skin='young_caucasian_male', suit='male_casualsuit05', shoe='shoes01', hair='short04', haircol=(.10, .055, .025), teinte=((.030, .032, .014), (.33, .33, .19)), t=V_),
  papa=dict(age=.63, muscle=.55, weight=.55, skin='middleage_caucasian_male', suit='male_casualsuit01', shoe='shoes01', hair='short04', haircol=(.085, .05, .025), teinte=((.10, .095, .085), (.74, .70, .60)), t=V_),
  papy=dict(age=.93, muscle=.40, weight=.50, skin='old_caucasian_male', suit='male_casualsuit01', shoe='shoes03', hair='short04', haircol=(.50, .49, .46), teinte=((.05, .035, .03), (.40, .27, .20)), t=V_),
  epouse=dict(genre=0., age=.64, muscle=.4, weight=.5, skin='middleage_caucasian_female', suit='female_elegantsuit01', shoe='shoes03', hair='short03', haircol=(.10, .05, .022), teinte=((.10, .03, .035), (.62, .30, .30)), t=()),
  fils=dict(age=.215, muscle=.5, weight=.5, haut=.5, skin='young_caucasian_male', suit='male_casualsuit01', shoe='shoes01', hair='short02', haircol=(.16, .085, .035), teinte=((.03, .05, .09), (.30, .42, .58)), t=()),
  fille=dict(genre=0., age=.20, muscle=.5, weight=.5, haut=.5, skin='young_caucasian_female', suit='female_elegantsuit01', shoe='shoes03', hair='ponytail01', haircol=(.22, .12, .05), teinte=((.14, .05, .04), (.78, .40, .30)), t=()))
if __name__ == '__main__':
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'civils.py'); s = open(f, encoding='utf-8').read()
    for a, b in (("('chin/chin-prominent-incr', .5))))[who]", "('chin/chin-prominent-incr', .5)))); C.update(FAMILLE); C = C[who]"), ('gender=1.0', "gender=C.get('genre', 1.)"), ('height=.58', "height=C.get('haut', .58)"), ('commando=.18)[who]', "commando=.18).get(who, .40)")):
        assert a in s, a; s = s.replace(a, b)
    if sys.argv[2] not in ('heros', 'papa', 'papy'): s = s.replace(".40, 330, .30, .58, 'barbe'", ".0, 330, .30, .58, 'barbe'")      # ni barbe ni menton bleu
    exec(compile(s, f, 'exec'), dict(__name__='famille', __file__=f, FAMILLE=FAMILLE))
