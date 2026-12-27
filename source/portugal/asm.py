# puts the generated south into the network file
ss=open('south_stations.js').read().split('  cx += 60; //@NORTH\n')
b=open('net_body.t.js').read()
b=b.replace('//@SOUTH1',ss[0]+'  cx += 60;').replace('//@SOUTH2',ss[1]).replace('//@LINES',open('south_lines.js').read())
if __import__('os').path.exists('decor.js'):
    i=b.index('  NET.decor = {'); j=b.index('  };\n',i)+5; b=b[:i]+open('decor.js').read()+b[j:]
open('net.js','w').write(open('net_head.js').read()+b)
