import sys,glob
from PIL import Image
fs=sorted(glob.glob(f'/tmp/fhtest/g_{sys.argv[1]}_*.png'));n=len(fs);g=Image.new('RGB',(1920,540*((n+1)//2)))
for i,f in enumerate(fs):g.paste(Image.open(f),((i%2)*960,i//2*540))
g.save('/tmp/fhtest/sheet.png')
