import asyncio,tts,time
exec(open('nar.py').read().split('async def m')[0])
for k,(t,r) in L.items():
    for a in range(5):
        try: asyncio.run(tts.say(t,f'v/{k}.mp3',rate=r,pitch='-8Hz'));break
        except Exception as e: print(k,type(e).__name__);time.sleep(4)
