import asyncio,tts
L={'n1':('Vinte anos de idade. Campeão mundial dos pesos-pesados. O mais jovem da história.','+12%'),
'n2':('As dezenove primeiras lutas? Dezenove nocautes!','+12%'),
'n3':('Michael Spinks chegou invicto. Durou noventa e um segundos.','+12%'),
'n4':('Teve adversário que perdeu a luta antes do gongo. Só de olhar pra ele.','+10%'),
'n5':('Até que, um dia... ele caiu.','-4%'),
'n6':('Esta é a história de Mike Tyson.','-4%')}
async def m():
    await asyncio.gather(*[tts.say(t,f'v/{k}.mp3',rate=r,pitch='-8Hz') for k,(t,r) in L.items()])
asyncio.run(m())
