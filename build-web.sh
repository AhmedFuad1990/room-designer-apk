set -e
npx esbuild src/main.js --bundle --minify --format=iife --outfile=out.js
python3 -c "
a=open('src/shell.html').read();j=open('out.js').read().replace('</script','<\\\\/script')
open('www/index.html','w').write(a.replace('/*JS*/',j))"
rm out.js
