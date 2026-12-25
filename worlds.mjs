// The worlds of the main game, 25 levels each. Every world has its own colours and its own way of cutting up the board
// (styles, for tools/make-levels.mjs), and a rule that you meet there more often (loves).
export const worldSize = 25;
// The levels lie in packs, one file each. The game loads a pack when you get there. The leaderboard only knows the first
// file (cloudflare/worker.js), so a second pack needs a new Worker. More levels: add worlds, and make them with tools/make-levels.mjs.
export const packSize = 1200;
export const fileOf = pack => pack === 1 ? 'puzzels.json' : 'puzzels-' + pack + '.json';
export const packOf = id => Math.ceil(id / packSize);
export const worlds = [
  ['Klaverveld', '8fbe6c d7da70 f3bc57 63ac93 e8a581 a9c8dc b3a0d6 d993a6 6f9c70 d6c8a1 70b8b4 e4b7ce', 'rond vlek', 'cactus wijzers'],
  ['Citroenterras', 'f3cb55 e8a949 f0df92 ce8d5d e88166 a2bc65 69afa5 78a8cc d88eae ab95ce d5b28a a8d1b6', 'tegels blokken', 'kommen grijs'],
  ['Perzikgaard', 'e9977a f2b267 ecb6ac b47863 f3cd8f d389a7 9e7eb4 81ab7c a7c2df b6a089 78b3ab c3cc86', 'reus rond', 'stenen draden'],
  ['Waterlelievijver', '5aadc4 68bfb1 7da3d5 93cadd 507f9a a3c67a f4cb78 db8ca8 b397d2 8ad6ba eaa680 a8b5de', 'ringen golf', 'spiegel slapers'],
  ['Lavendeldreef', 'a089ce 8472b5 b5a2df c68cbc dda7d1 839bd2 67b1c6 e2c182 a2c295 efad93 82ada6 d57d9a', 'banen golf', 'mist hekken'],
  ['Mosvallei', '819c64 a9b578 c4ce96 a57c5c e0ab76 618f79 7dadad b5a5c6 d6acb1 9aa5c5 d9cb85 cb8e86', 'slang trap', 'molen muizen'],
  ['Koraalkust', 'e68c95 e8a38b f3bd9c d77a9b dcc5a4 58b7b2 8bcbd0 739bc2 b398cf aec67f e8ca70 9e889d', 'golf stralen', 'beelden dubbel'],
  ['Dauwbos', '68a18d 84b69e 8dc1b5 6195a1 aac8a0 b4d2d9 8e9fc6 b4a1c5 e0b67e d794a2 d4cf9c c39479', 'kronkel slang', 'leugens muizen'],
  ['Amberduinen', 'dc9d55 edbd7d f5d693 c28a67 cf7761 a9809a 8ba795 d4c48f 86acc2 e4a496 a8a7cf 7eae85', 'trap golf', 'leeg cactus'],
  ['Kersenlaan', 'e58ca6 f2b3c4 c9627f f6d2d9 9c5a6e b9d59a 8fb87a e9c08f d7a3d0 a88bc4 7fb5b0 f0dca8', 'rond vlinder', 'ruzie kommen'],
  ['Maanserre', '8191c3 9ba7df b3afd4 7c81a6 c4ade6 7aaab9 b2c6dc e7d091 d893b7 94ba9b d9ab91 64a39d', 'ringen spiraal', 'stukken lampen'],
  ['Sterrenhaven', '6f9ac6 5f80af 97b9df 86abc8 83bdb6 eac97e d9a2a9 b4a2d5 a3c58a e6a37b 9b7fae c6c6df', 'stralen draai', 'rondom beelden'],
  ['Herfstpark', 'c96f3b e09a4a a8503a f0c363 8a6a3f 7f8f4a b5a95c d98a6a 9a5a62 6f8a86 cbb28a e6b88c', 'vlek reus', 'wijzers stukken'],
  ['IJsbloementuin', 'a9cfe6 cfe6f2 82b0d4 b9c4ea 8f9fd6 d9d2ee 74c3c9 a8dcd8 6b93b8 e3b8cf c2d6a9 f0e3b4', 'draai vlinder', 'spiegel stenen'],
  ['Theeplantage', '7fa65a a9c477 5f8a5c c9d69b 8fb59a d9c48a b98f5e e3a86f 6fa09a a7c7cf cf8f7a b8a7c9', 'slinger trap', 'kommen molen'],
  ['Zonnebloemveld', 'f4c43a f7dc7c e39a2f b9792f 9cbc4f 6f9c4b 78b7d9 a8d3ea ea8556 cf6a5a c9a3d4 8f7fb9', 'stralen spiraal', 'leeg hekken'],
  ['Mistmoeras', '8a9a8f a9b8a6 6f8580 c3cbb8 93a6b5 b7c4cf 7a8fa6 b59fae d1bfae a3916f cdb56f 7fa58b', 'slang vlek', 'mist muizen'],
  ['Porseleinzaal', '5b86c4 86a9db 3f6aa8 b3cbea d7e2f0 7fc0cf e6c98f f0dfba 9a8fc9 c78fa0 8fb49a e3a07f', 'tegels blokken', 'grijs draden'],
  ['Kruidenmarkt', 'd9822b e8b04a b8472f f1cf7a 8f4a3a a67c3d c9a24f 7a9a4a 4f8a6a d98fa0 8c6aa0 6fa9b8', 'gelijk tegels', 'hekken ruzie'],
  ['Kwallenbaai', '7fd0d6 4fa9c4 a88fe0 d79fe6 f2a7cf ffc7b0 5f86d6 8fe0b8 c3e58f f0e08a 3f7fa8 e08a9f', 'golf kronkel', 'draden rondom'],
  ['Boekenzolder', '8f5a4a b5785a d9a36f 6a7f5a 9aa77a 4f6f7f 8fa9b5 a5526a d4b98a 7a5f8a c79ab0 e3cfa0', 'banen tegels', 'leugens slapers'],
  ['Neonkas', 'ff8fc4 ffb05c f4ec6a 8ff0a0 5fe0d6 6fb4ff a98fff e57fff ff7f8f c8f56a 4fcfa8 ffd0e8', 'ringen gelijk', 'lampen stukken'],
  ['Gouden zaal', 'e3b23f f3d37a c48f2a f8e6ae a8743a 8f3f4f c46a6a 5f8f7f 8fbfae 6a6fa8 b7a3d9 dfa07a', 'spiraal gelijk', 'dubbel beelden'],
  ['Noorderlicht', '82c8b2 66b6a2 8ca9dc b4a0df 9a82c9 e0abd4 93c7de c3d29d e8c883 d788ad 7a8cbb eba996', 'golf banen', 'rondom leeg'],
  ['Middernachtstrein', '588cc3 c3aefa d98255 0770a8 a38ee2 9e5040 61b2ea b9c26c 68892f f3a88f a2679c 71b48a', 'banen golf', 'lampen draden'],
  ['Jazzkelder', 'a67e74 fba17c bb8edd 965357 c59751 ccb3d3 dd8291 53b1c3 1b76b0 529356 9564ab 97cb91', 'kronkel blokken', 'beelden kommen'],
  ['Wijngaard', 'ffb3d8 7a971c c8ca5c ba6aa7 7ebc5e bf9541 e888ae 69bbf5 2e96df 80e1e3 47a597 f0a67d', 'rond stralen', 'stenen cactus'],
  ['Vuurtorenkaap', 'e98886 3390d9 82e3e7 fcb49f 6eb8f9 44a8a8 ba765c a5c053 f3a2f6 bb78cf 958e03 cad98d', 'golf trap', 'mist wijzers'],
  ['Bamboebos', 'babd7e 799983 e2d3ba a2a788 a5e6c5 af8e59 c4d394 c2b2ea c08ab2 9fc4c7 78a0c8 e9aaa8', 'banen slinger', 'molen paarden'],
  ['Zoutvlakte', 'f6a8a9 65bbd6 fdd18c d19ba5 b4dcfc d8b769 fac9c7 96dcb2 baa9f5 94ba9d f2c0fe 84d0e6', 'tegels vlek', 'leeg kommen'],
  ['Kleine markt', 'c2774f a4e2aa faa2b6 ee964f 62b46d e87589 fdbf89 7498f7 68c6d5 359aa4 ad75bf b5b1ee', 'blokken gelijk', 'hekken ruzie'],
  ['Fluwelen theater', 'b4756f d7abd1 cda349 895d58 cb7dba 8e7203 e7857a 2d85bd 53ae9a 769fed 29836b 6bcccc', 'vlinder ringen', 'dubbel lampen'],
  ['Turquoise lagune', '5ab8c9 95e4c3 be8112 369b97 77cbae e9ac51 76d4e4 b56dbd eea7ee da8980 7dab4c 9d99f5', 'golf slang', 'spiegel stenen'],
  ['Kastanjelaan', '9b7755 d9b47b 73ab74 d3816c bb9630 567824 a45037 bea0eb 4589ca 78c9e2 9867a3 466e98', 'vlek trap', 'slapers wijzers'],
  ['Bloemenkiosk', 'f2a8cf df9781 b5e9aa facad8 fba992 8fbc82 d592c8 89dbfb 68b5ee d5b769 b7aefa 9cd1b5', 'rond vlinder', 'grijs muizen'],
  ['Poolstation', 'a0cbfc 5cbcc5 a8a8dd a4e6fb 70d0dc d2d0fb 76bef5 f5b47d cddfa1 f2a0c1 a0c17d e89489', 'draai tegels', 'mist hekken'],
  ['Kaneelmolen', 'fba04e c16f66 ad9d2f ffbf96 d99082 dac242 c57a02 7193dd 6ecdda e59ee3 51a690 7ddc91', 'draai spiraal', 'molen cactus'],
  ['Onweerslucht', '998ee1 1972a8 beb851 b4b6db 608db0 736f1d 7866b8 bf6f73 5db197 ef8b97 928f3d 8f5c6b', 'stralen trap', 'draden beelden'],
  ['Rozentuin', 'fcadb1 c69eba b2ecb2 faccdd eca0d6 a0bf70 ec8e95 82d1e7 f7ce87 d2a36f 88b1dd c8c3f9', 'ringen rond', 'ruzie kommen'],
  ['Kopermijn', '886447 edad74 46a7b5 d57766 a9720d 80cbdc c79d94 5765b4 27897c a56bb0 d8a2e9 9dc779', 'kronkel slang', 'stukken stenen'],
  ['Olijfheuvel', 'c9c284 959355 d09a7b ddd9a9 a29f83 eebca7 a5b583 a7b1ea 90ddf3 7b95c4 64b4b6 b98498', 'golf vlek', 'rondom paarden'],
  ['Vlinderkas', 'c49dc7 a0eeca ebb768 fcc3fe 71be9d f7d2a9 ccb4fc fbabb2 79d4e9 68b7d9 a1d193 c6a982', 'vlinder stralen', 'spiegel zonnen'],
  ['Regenstad', '9accf2 7596a1 b3a0d0 6eadce b0e1ed e6c4f6 9abacd e3b090 c37f7e acab6e acc99a efd1b8', 'banen blokken', 'draden mist'],
  ['Bessenveld', 'f684ac 5e87e2 84dc87 b7728e 9eb5f8 59a046 f9b6db d7a23c 51b4b3 82e2ec c57b16 f2c380', 'vlek reus', 'muizen leugens'],
  ['Sterrenwacht', '8381b4 bcb8df 786b11 4867af b48fd9 b99e3d 64a0e6 248c84 a84b60 d07b7f 87cb8a 9a7f5a', 'stralen spiraal', 'beelden zonnen'],
  ['Pannenkoekenboot', 'd4c797 e19670 72b4df fed18c fcaf81 8bdefe c8b15a e2a2e4 fdc5d6 7fc69f b0e9ad bbc1f8', 'ringen reus', 'kommen dubbel'],
  ['Zijderoute', 'bf9f3f faaeb0 3a9fa4 c47226 df858c 6ecfcb e7bc4f 9882e3 d393ef c5629b 3daff7 65bf72', 'slang banen', 'stukken draden'],
  ['Vuurvliegjesnacht', '95b0ec 667211 9ecb73 5566a5 a09262 468f6d 648ec9 edaaa0 ac553c d67982 964c86 5abbb4', 'vlek kronkel', 'lampen muizen'],
  ['Paleistuin', '92d3a5 fccd8a d394d5 afecb2 d5a15a f9c3f6 9bb67d 84bcec 81dfef f4a0af c6bbfb cec46d', 'vlinder tegels', 'spiegel hekken'],
  ['Marmeren hal', 'eacc98 6796c3 d6928a ac8857 a6c1f8 f1abb9 cab490 9ae3de 7cb491 b298d0 88cbbd e5cbdd', 'gelijk tegels', 'leeg paarden'],
  ['Dropfabriek', 'bf9ad3 b98020 82e3df be689c f2ac4a 349aa0 fdb4df 7ec289 7d81d3 63b1d3 539e48 fc8599', 'slinger blokken', 'ruzie cactus'],
  ['Oude haven', '2a7499 faa488 51b4b5 7ec3f8 b26c33 608f88 5096d2 99537c baa03d cb8992 756d0a 9e75ae', 'trap golf', 'wijzers rondom'],
  ['Pauwenplein', '62bdd3 4ca35e 9675d4 81e3e4 74d98c c8adfe 4098b3 f79160 cd6a3d e079b6 af9f4d e3d086', 'stralen draai', 'zonnen beelden'],
  ['Dennenhut', '4b7e47 e9aa90 c9696c 66ad86 ce8c3c 9e503c 8ed18c 898ee0 3f80a9 72bcfe 88538f d984b2', 'trap rond', 'slapers stenen'],
  ['Saffraanpaleis', 'dd8e46 dbd384 a371c3 a88431 b6b141 d8aafb f7ab45 54abb6 7ed0f0 de749f 6caafc f5a4af', 'ringen vlinder', 'zonnen dubbel'],
  ['Blauwe grot', '59affb 80deef 4f9c7b 678bc8 4aa9bb 7ac7a5 99c0fa e2873f fb92bf d5d284 c07dca d0b02c', 'kronkel golf', 'spiegel lampen'],
  ['Vioolwinkel', '9d5424 deb0ad 9d944e d07260 c09794 787a0e 98735f 489bb9 675da6 94c775 77beef aa7cc1', 'golf slinger', 'draden kommen'],
  ['Papaverheuvel', 'c5787f a9e1a8 bda921 ffaaa9 569e64 b57e01 f48763 70acf7 da8fe6 409ab3 6dbfa1 ab70cb', 'rond vlek', 'cactus wijzers'],
  ['Zwembad', '9dd1e9 6dbcb2 f39b8b 8decfa 75d3c5 fdcaae 74c3e5 f7c0fb c9a7e6 caba83 b6e9aa 8bc37e', 'tegels golf', 'spiegel rondom'],
  ['Platenzaak', 'c199f7 389d9c e3ae3c ba68b7 84e1f3 ce7620 f5b6ec 6ccc7c f68b9d 63bbd4 598ce3 80991b', 'ringen spiraal', 'molen grijs'],
  ['Heidepad', 'a683a5 e0d0ea a4ba88 c7a5d3 a19db9 7c9c6b e6b5d5 8adaea f6ce96 ca8f70 52a5b6 b7d69e', 'slang vlek', 'mist slapers'],
  ['Chocolaterie', 'aa8b6e f0a79a 9a497a a16124 c16467 c393b8 dc9555 127b91 88cea5 4da2bf 846fb9 597f3e', 'blokken tegels', 'stukken dubbel'],
  ['Zonsondergangstrand', 'eeb190 d497af e3d1fe fcc7b7 fca0b9 bab0fa e49570 71d0c6 b9e4a6 afba63 8ae7e8 86b5dc', 'banen golf', 'rondom zonnen'],
  ['Glasblazerij', '5cbcc8 fbcac4 b9a6f4 84e4ee dd9b7a c8cbfa 78d1bd c7e098 a6b570 fbb27a da91b7 f8a4b5', 'rond draai', 'spiegel kommen'],
  ['Muntveld', '92c8bb c1e7b1 87e7f2 84bb8c acce84 5dbec5 8ddfc0 fdb5e2 e29a82 aaa7f1 fcc495 c0caf1', 'vlek gelijk', 'cactus paarden'],
  ['Kaarsenwinkel', 'd1b49a ad8571 88a4d7 f7cd9e d39584 bcd3fe b19c65 4ea0a1 9fd7b5 84bbb0 eeb8dd abb9f0', 'trap gelijk', 'lampen grijs'],
  ['Zwarte bergen', '58a2e2 307d3d 735ca2 a9b5e8 72b069 9b7ccb 2f83bd b96735 e4b65a dc879c 87cea6 85622a', 'trap stralen', 'hekken leugens'],
  ['Suikerspinkermis', 'fca5c1 b29fee 89ebeb f3cbec c8baee 64c3b7 cf9baa dccf81 acbb71 84c8f3 91d4a9 e7af6e', 'spiraal draai', 'molen ruzie'],
  ['Drijvende markt', 'f3b97f 379c9a 71c673 ca7019 83e3dc 899c2b ea903c b799f2 7a82cd d16697 f6b4e7 f78ea4', 'slang reus', 'wijzers stenen'],
  ['IJsgrot', '6dccda b8dbfc 8ae5d2 73b5e3 99befe 5ebeb5 87d5f9 ee9889 dbc97b e8afe1 b0b389 fac7c4', 'kronkel stralen', 'mist leeg'],
  ['Vossenhol', 'bc8b6d 55773b e2b666 a74c41 7eb16c ad6e13 f19486 4f73bb 85a9e7 6fcec3 379892 a7719d', 'kronkel rond', 'slapers muizen'],
  ['Balkon in Parijs', '7993b2 fec3b9 b5ac72 9fbcf2 c07c7c dcbe84 a8dafe c398c3 96945a 98e0c4 62b9bc e2bdf2', 'blokken banen', 'beelden kommen'],
  ['Kruidentuin', 'b6ddb5 919277 c4a6d8 a5b883 c6c1a5 e1caf4 77ac84 8495c3 c78b95 84cde4 6ab0cd f1cfba', 'tegels rond', 'cactus grijs'],
  ['Maanstation', 'a0a4dd bfdaf1 47a0a1 878cbb a1c2d7 85afb0 cbbdfa e3c189 bd806c de9fa6 f8c2c7 b6b47c', 'spiraal gelijk', 'molen stukken'],
  ['Tapijtenbazaar', 'f57f7b f3c481 5888df c0725c dd9a28 9bbcf9 fca7bb 53a07f 70cf7e ca84dc 90e2c3 5aaacb', 'vlinder tegels', 'dubbel leugens'],
  ['Getijdenpoel', '369ba4 fdb6a3 76cc79 82e2ee da6761 59a146 5cbbca b57edc e5a8fd e59831 fa8695 b18533', 'slinger golf', 'rondom spiegel'],
  ['Herenhuis', '7d9475 fba286 955b27 88cca5 d67781 c29e4b 46795b 7756a4 7d95e4 4b7fb5 70c2fa c6a0cf', 'gelijk blokken', 'hekken paarden'],
  ['Abrikozendal', 'fcc6b3 bea975 f697a5 f7ad72 d3c39a efb3c4 e1957a 77c2fa 86e6e1 67bfb2 ce9ce0 b8d1f7', 'reus golf', 'kommen zonnen'],
  ['Nachtvlucht', '8d89dc 147590 e8b060 a8bfe5 53b0c4 bc6c30 726db4 6d9d52 e08a89 767132 b0638a 86c17a', 'draai stralen', 'lampen wijzers'],
  ['Keramiekatelier', 'd89e94 92e6ef 98955a fec1af 66b0cb cdc788 b87f7a bac3fa 53a393 8fb684 968ec4 8acac4', 'ringen rond', 'stukken stenen'],
  ['Eikenbos', '9aa66b 9e5723 317e40 a9cc71 e1ac8a 4d977a 93840b b474a1 5f65a8 9dadf3 459bd5 d37f5d', 'vlek slang', 'muizen slapers'],
  ['Tropische regen', '82c19a c464a4 a1873d a3e2b3 faa1e5 db9f23 56aa57 6398f2 fe8784 fcc08d 84cef5 c18ee0', 'golf slinger', 'draden mist'],
  ['Uitkijktoren', 'ddbb94 7bb0ed b5eab7 c3ab54 acd1f9 8bcc91 ffd38d de96c4 f6b7ed c2b1f9 6ecdda f99b90', 'stralen trap', 'wijzers hekken'],
  ['Fonteinplein', '83cef4 dc9c64 67bea7 afe4ef fdc689 7ed5bd 6db6dd dfa2e6 eec9f3 c3c570 cce29d e5a7aa', 'ringen tegels', 'spiegel beelden'],
  ['Wolkendek', 'a1c3e1 b79de7 e59a69 b2e1fd d5befc faca8b 7bb1e8 8dc782 dfa5ba b8d4ab c0ac54 fcac93', 'vlek golf', 'mist zonnen'],
  ['Zeewierbos', '66b697 5e751c 4087ad 579970 a7c981 7fc8f0 137c71 d27a79 9d4a79 a997ed e7a59a 9b6032', 'slang kronkel', 'draden rondom'],
  ['Antiquariaat', 'b37840 dfacac 237a60 985932 d6828a 58b19d cb9f4c 7558a6 aa9bee 638ec2 6dcadc a96ea3', 'tegels banen', 'leugens grijs'],
  ['Speelhal', 'c39eeb 379b94 fea84e 877ed0 88e4d2 d26e32 e7bef8 9baf47 f18e93 61b6d3 c669a7 b9ce6c', 'blokken draai', 'paarden lampen'],
  ['Bakkerij', 'e8b066 f9cfba d7d688 bdaa81 e8b8a8 b9bb65 fac186 94b8fe 7cdcd4 e297c6 b6cef7 f8b7eb', 'rond reus', 'stenen kommen'],
  ['Vulkaaneiland', 'c67a5d f5a4ad 287b5e 9d5437 b65a74 5cb9aa c69c8c 625fa9 7b89d9 9bb2ff 857f27 3a8d98', 'stralen kronkel', 'ruzie zonnen'],
  ['Kersenbloesem', 'faa2b7 fdc3fe cbdf94 c99dab d69cd9 bfad55 fcbec7 74cce6 abe3fa 8cca9b ecb582 93afdf', 'vlinder vlek', 'leeg spiegel'],
  ['Edelstenenkluis', '9b7bbb a1dca2 f78863 dcadfa 4fa25c bb7663 a597fd 59bbbb c5b451 329ce7 fdb98a e184c2', 'gelijk spiraal', 'stukken paarden'],
  ['Duinpan', 'a58f60 ebcec0 77bed9 c0b388 cc9473 59a1af d1c990 b496cb d3b1e5 9be1db e59fa7 81aa80', 'golf reus', 'cactus rondom'],
  ['Winterpaleis', '91c8e8 b09eea f6a58f c1dbff cbb9fc fec7c6 6cb4e9 a5ca7f a7e9bb e68fb2 77baad f2c783', 'draai ringen', 'hekken dubbel'],
  ['Zomeravond', 'd8986a f69ff0 4b92e6 fec289 c36bad 8ec3ff d16939 669e40 89c480 9be4bc 53b4be aa8eef', 'banen slang', 'beelden lampen'],
  ['Laatste halte', '5cb9cb d1674a f0baf7 82e3e8 f9a562 b07cda 369c9b a1961f dd8fae d9d587 4693e5 7dc162', 'trap spiraal', 'molen leeg']
].map(([name, colors, styles, loves], i) => ({id: i + 1, name, colors: colors.split(' ').map(color => '#' + color), styles: styles.split(' '), loves: loves.split(' ')}));
// So many packs are there now. The worlds go on after that, ready for the next ones.
export const packs = 1, total = packs * packSize;
export const worldOf = id => worlds[Math.min(worlds.length, Math.ceil(id / worldSize)) - 1];

// How much two boards of the same size look alike, however you turn or mirror them: the share of borders that differ.
function borders(regions, n) {
  const list = [];
  for (let i = 0; i < n * n; i++) { if (i % n + 1 < n) list.push(regions[i] !== regions[i + 1]); if (i + n < n * n) list.push(regions[i] !== regions[i + n]); }
  return list;
}
const turned = (n, how) => Array.from({length: n * n}, (_, i) => { let x = i % n, y = Math.floor(i / n); if (how & 1) x = n - 1 - x; if (how & 2) y = n - 1 - y; if (how & 4) [x, y] = [y, x]; return y * n + x; });
export function difference(first, second) {
  if (first.n !== second.n) return 1;
  const {n} = first, one = borders(first.regions, n);
  let least = 1;
  for (let how = 0; how < 8; how++) {
    const other = borders(turned(n, how).map(i => second.regions[i]), n);
    let changed = 0, total = 0;
    for (let i = 0; i < one.length; i++) { if (one[i] || other[i]) total++; if (one[i] !== other[i]) changed++; }
    least = Math.min(least, changed / total);
  }
  return least;
}
// The places of the cats, the same for every way you turn or mirror them.
export const footprint = ({n, solution}) => n + ':' + Array.from({length: 8}, (_, how) => { const at = new Map(turned(n, how).map((from, to) => [from, to])); return solution.map(i => at.get(i)).sort((a, b) => a - b).join(); }).sort()[0];
