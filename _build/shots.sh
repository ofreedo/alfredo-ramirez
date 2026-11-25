#!/bin/bash
# Re-take portfolio screenshots: bash _build/shots.sh (run from the repo root)
# Every card uses <name>-800.jpg; the four large cards (railway-inn, sv-canton, van-winden, paul-wagner)
# also use the 1440px <name>.jpg in their srcset.
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p /tmp/arshots
shot() {
  "$C" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1440,900 --virtual-time-budget=12000 --screenshot="/tmp/arshots/$1.png" "$2" 2>/dev/null
  sips -s format jpeg -s formatOptions 80 "/tmp/arshots/$1.png" --out "assets/work/$1.jpg" >/dev/null
  sips -Z 800 -s format jpeg -s formatOptions 78 "/tmp/arshots/$1.png" --out "assets/work/$1-800.jpg" >/dev/null
}
shot los-freseros https://paleterialosfreseros.com/
shot primeline https://primelinepc.com/
shot jxr https://jxrconstructors.com/
shot sv-canton https://www.svcanton.com/
shot paul-wagner https://www.paulwagnerwine.com/
shot van-winden https://www.vanwindenlandscaping.com/
shot mis-antojos https://www.antojosnapa.com/
shot mannys-apparel https://mannysapparel.com/
shot masoods-lodge https://www.masoodslodge.com/
shot garretts-cheesecakes https://cheesecakesforever.com/
# Napa Valley Railway Inn: headless Chrome catches its ticket still closed, so that one comes from WebKit,
# about 5 s after load once the ticket has opened on the boardwalk photo (frame "r1"):
#   swift ../mel-electric/_build/page_snap.swift https://www.napavalleyrailwayinn.com/ /tmp/arsnap-rail 1440 900 "r1=top@0|r2=top@0"
# The capture is 2880x1800 with a scrollbar strip on the right, so crop 36px off each side, then scale:
#   sips --cropToHeightWidth 1755 2808 /tmp/arsnap-rail/r1.jpg --out /tmp/arsnap-rail/r1-crop.png -s format png
#   sips -z 900 1440 -s format jpeg -s formatOptions 80 /tmp/arsnap-rail/r1-crop.png --out assets/work/railway-inn.jpg
#   sips -z 500 800 -s format jpeg -s formatOptions 78 /tmp/arsnap-rail/r1-crop.png --out assets/work/railway-inn-800.jpg
ls assets/work
