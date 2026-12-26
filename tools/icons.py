# Separa do pacote Game Icons (CC BY 3.0) só os desenhos usados em tatuagens e na interface.
# uso: python3 -I tools/icons.py caminho/icons.json assets/icons.json
import json,sys,re
T={
'feras':'lion tiger-head tiger wolf-head wolf-howl direwolf bear-head polar-bear gorilla charging-bull bull ram-profile horse-head eagle-emblem eagle-head hawk-emblem raven owl swallow bat rooster cobra snake rattlesnake snake-tongue dragon-head dragon-spiral double-dragon sea-dragon spiked-dragon-head hydra scorpion spider-alt octopus shark-jaws crocodile-jaws fish-monster',
'guerra':'oni samurai-helmet spartan-helmet viking-head viking-helmet black-knight-helm minotaur werewolf medusa-head grim-reaper devil-mask tribal-mask ceremonial-mask totem-mask broken-skull crowned-skull pirate-skull horned-skull daemon-skull skull-crossed-bones death-skull triple-skulls crossed-swords winged-sword plain-dagger dagger-rose katana trident thor-hammer crossed-axes battle-axe fist boxing-glove crossed-pistols',
'simbolos':'anchor gothic-cross jerusalem-cross compass crown queen-crown laurel-crown angel-wings feathered-wing heart-wings spiky-wing flame lightning-arc sun striped-sun moon star-swirl all-seeing-eye eye-of-horus yin-yang triquetra aztec-calendar-sun pierced-heart heart-organ crown-of-thorns heavy-thorny-triskelion tribal-pendant hourglass spade-skull dice-fire clover',
'flores':'rose shut-rose lotus lotus-flower flower-emblem vine-flower sunflower butterfly butterfly-flower palm-tree bonsai-tree pine-tree tree-roots oak-leaf flower-twirl pentagram-rose'}
UI='high-kick punch punch-blast grab body-balance boxing-glove-surprise boxing-ring weight-lifting-up jumping-rope run meditation heart-beats brain trophy trophy-cup medal money-stack calendar whistle microphone megaphone contract shaking-hands teacher podium scales weight-scale sprint muscle-up strong biceps armor-upgrade bandage-roll knee-bandage bandaged knee-cap leg foot-trip arm-sling health-normal hospital-cross achievement ranking-1 podium-winner podium-second trophies-shelf lightning-trio sound-on sound-off settings-knobs exit-door return-arrow save open-book book-cover newspaper crowd stairs-goal target-arrows shield stopwatch hearts teamwork team-idea three-friends person video-camera game-console joystick keyboard mouse perspective-dice-six-faces-random divergence cycle anatomy tape gloves t-shirt shorts mohawk beard comb eyeball nose-front lips face-to-face musical-notes speaker spotlight walk theater-curtains swords-emblem price-tag hand-ok thumb-up thumb-down padlock checkered-flag plain-arrow uppercut kick shin-guard mouth-watering wrestling chained-arrow-heads headshot broken-bone water-drop drop-weapon round-shield'
J=json.load(open(sys.argv[1]))['icons'];out={'t':{},'i':{}};miss=[]
def d(k):
    e=J.get(k)
    if not e: miss.append(k);return None
    p=re.findall(r' d="([^"]+)"',e['body']);return ' '.join(p) if p else None
for g,l in T.items():
    out['t'][g]={}
    for k in l.split():
        v=d(k)
        if v:out['t'][g][k]=v
for k in UI.split():
    v=d(k)
    if v:out['i'][k]=v
json.dump(out,open(sys.argv[2],'w'),separators=(',',':'));print('faltam',miss);print({g:len(v) for g,v in out['t'].items()},len(out['i']))
