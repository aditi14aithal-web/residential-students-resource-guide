#!/bin/sh
# Compiles the server, makes HostelServer.jar and runs the tests. Needs JDK 11 or newer.
set -e
cd "$(dirname "$0")"
OUT=$(mktemp -d)
mkdir "$OUT/main" "$OUT/test"
find src -name '*.java' > "$OUT/sources"
javac --release 11 -encoding UTF-8 -Xlint:all -d "$OUT/main" @"$OUT/sources"
jar --create --file HostelServer.jar --main-class bmsce.hostel.Main -C "$OUT/main" .
javac --release 11 -encoding UTF-8 -cp "$OUT/main" -d "$OUT/test" test/bmsce/hostel/ServerTests.java
java -cp "$OUT/main:$OUT/test" bmsce.hostel.ServerTests
