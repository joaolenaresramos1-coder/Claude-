import struct,sys,os
def table(path):
    f=open(path,'rb'); n=struct.unpack_from('<I',f.read(12),8)[0]
    f.seek(0x800); hdr=f.read(8+12*n)
    return f,[struct.unpack_from('<III',hdr,8+12*i) for i in range(n)]
if __name__=='__main__':
    f,ents=table(sys.argv[1]); print(len(ents),'entries')
    if len(sys.argv)>2:
        os.makedirs(sys.argv[2],exist_ok=True)
        for h,sec,sz in ents:
            if sz==0: continue
            f.seek(sec*0x800); open(f'{sys.argv[2]}/{h:08x}.bin','wb').write(f.read(sz))
