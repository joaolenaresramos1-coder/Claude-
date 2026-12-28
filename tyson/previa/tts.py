import certifi; certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,asyncio,sys
async def say(t,out,voice='pt-BR-AntonioNeural',rate='+0%',pitch='+0Hz'):
    await edge_tts.Communicate(t,voice,rate=rate,pitch=pitch).save(out)
if __name__=='__main__': asyncio.run(say(sys.argv[2],sys.argv[1],*sys.argv[3:]))
