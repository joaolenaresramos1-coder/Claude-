import glob as _g,os as _o
R='/tmp/claude-0/s/984684486297/scratchpad/ali/'
FT={_o.path.basename(f)[:-4]:f for f in _g.glob(R+'nv/*.mp4')}
SRC={_o.path.basename(f).rsplit('.',1)[0]:f for f in _g.glob(R+'src/*.*') if f.endswith(('.mp4','.mkv','.mov','.ogv','.avi'))}
SRC.update(FT)
