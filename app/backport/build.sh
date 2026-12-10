#!/bin/sh
set -eu
# Build-only stage. No signing key or compiler is copied into the runtime.
node -e 'const fs=require("fs");const records=fs.readFileSync("/lib/apk/db/installed","utf8").split("\n\n");const p=records.find(r=>/^P:busybox$/m.test(r));if(!p||!/^V:1\.37\.0-r32$/m.test(p))throw Error("Unexpected upstream BusyBox; review backport");'
apk add --no-cache alpine-sdk linux-headers openssl-dev utmps-dev utmps-static perl zip
commit=897ad9c7f39b3089bedb983517bec25993a59b8b
mkdir -p /build/aports/main /output/keys /output/doc /source
wget -q "https://codeload.github.com/alpinelinux/aports/tar.gz/$commit" -O /build/aports.tar.gz
echo '319d4394a596fe65a3c6d45e64352fcd714710bda0f765eae9222f6213dc3c98  /build/aports.tar.gz' | sha256sum -c -
tar -xzf /build/aports.tar.gz -C /build/aports/main --strip-components=2 "aports-$commit/main/busybox"
cd /build/aports/main/busybox
grep -qx 'pkgver=1.37.0' APKBUILD
grep -qx 'pkgrel=32' APKBUILD
cp APKBUILD APKBUILD.upstream
cp /backport/CVE-2025-60876.patch .
echo '92bc4c959b2f76977f9fa86a1c4f120e7ef13cd6298228b5eb6aa3ca61f462ce  CVE-2025-60876.patch' | sha256sum -c -
# Keep every Alpine patch/config/check. Add our patch last, then a distinct APK revision.
sed -i 's/^pkgrel=32$/pkgrel=32001/' APKBUILD
printf '\nsource="$source CVE-2025-60876.patch"\nsha512sums="$sha512sums\n%s  CVE-2025-60876.patch\n"\n' "$(sha512sum CVE-2025-60876.patch | cut -d ' ' -f 1)" >> APKBUILD
abuild-keygen -a -n
cp /root/.abuild/*.pub /output/keys/
cp /root/.abuild/*.pub /etc/apk/keys/
export REPODEST=/output/packages SRCDEST=/source JOBS=2
if ! abuild -F -r > /build/abuild.log 2>&1; then
  cat /build/abuild.log
  exit 1
fi
cat /build/abuild.log
# The upstream shell test harness can mask an earlier old-style FAIL.
# Permit only its observed date-timezone case, and separately require exact
# original/backport behavior equality for every command in that test (installer).
grep '^FAIL:' /build/abuild.log > /build/failures.txt || true
if [ -s /build/failures.txt ]; then
  printf 'FAIL: date-timezone\n' > /build/expected-failures.txt
  cmp /build/expected-failures.txt /build/failures.txt
fi
cp /build/failures.txt /output/doc/upstream-test-failures.txt
# GPL complete corresponding source: original tarball, full recipe/config/patches,
# and our build/install scripts. Never include ephemeral private signing keys.
mkdir -p /source/recipe /source/project-backport
cp -a /build/aports/main/busybox/. /source/recipe/
rm -rf /source/recipe/src /source/recipe/pkg
cp /backport/* /source/project-backport/
tar -cjf /output/doc/corresponding-source.tar.bz2 -C /source .
tar -xOf /source/busybox-1.37.0.tar.bz2 busybox-1.37.0/LICENSE > /output/doc/LICENSE
printf '%s\n' "Alpine aports: $commit" 'Original: 1.37.0-r32; project backport: 1.37.0-r32001' 'Fix: CVE-2025-60876; Debian busybox 1:1.37.0-8 / SUSE patch' > /output/doc/PROVENANCE.txt
sha256sum /output/packages/main/x86_64/*.apk /output/doc/corresponding-source.tar.bz2 >> /output/doc/PROVENANCE.txt
