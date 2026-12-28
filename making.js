// 가방과 만들기: 담는 것, 만들 수 있는 것, 그리고 그 화면

// 가방에 담는 것
const ITEMS = {
  wood: { name: '나무', icon: '<path d="M4 19 17 6l5 5L9 24z" fill="#a9763f"/><ellipse cx="6.500" cy="21.500" rx="3.600" ry="3.600" fill="#e6c48c"/><circle cx="6.500" cy="21.500" r="1.500" fill="#b98a4c"/>' },
  stone: { name: '돌', icon: '<path d="m4 20 3-9 8-5 7 4 3 8-5 5H8z" fill="#a4a7ab"/><path d="m7 11 8-5 7 4-8 4z" fill="#c9ccd0"/>' },
  water: { name: '물', icon: '<path d="M14 3c5 7 8 10 8 14a8 8 0 0 1-16 0c0-4 3-7 8-14z" fill="#55b7e0"/><path d="M10 17a4 4 0 0 0 4 4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' },
  seed: { name: '씨앗', icon: '<ellipse cx="14" cy="18" rx="6" ry="7" fill="#9b7650"/><ellipse cx="12" cy="16" rx="2" ry="3.500" fill="#c4a074"/><path d="M14 12c0-6 4-8 9-8 0 6-4 9-9 8z" fill="#6fb04f"/>' },
  cement: { name: '시멘트', icon: '<path d="M5 9c3 2 15 2 18 0l1 14c-4 2-16 2-20 0z" fill="#d9d6cc"/><path d="M5 9c2-3 5-2 9-2s7-1 9 2c-3 2-15 2-18 0z" fill="#b9b4a6"/><path d="M9 14h10v5H9z" fill="#3f7fc0"/><path d="M11.500 16.500h5" stroke="#fff" stroke-width="1.500" stroke-linecap="round"/>' },
  charred: { name: '벼락 맞은 나무', icon: '<path d="M4 19 17 6l5 5L9 24z" fill="#3a3331"/><ellipse cx="6.500" cy="21.500" rx="3.600" ry="3.600" fill="#6b5548"/><path d="m18 8-5 4 2 1-6 6" fill="none" stroke="#ffc53d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
  oil: { name: '석유', icon: '<path d="M7 6v17c0 2 14 2 14 0V6z" fill="#c8443a"/><ellipse cx="14" cy="6" rx="7" ry="2.500" fill="#8c2f28"/><path d="M7 11c2 2 12 2 14 0M7 18c2 2 12 2 14 0" fill="none" stroke="#4a5360" stroke-width="1.500"/><path d="M14 12.500c2 2 2.500 2.500 2.500 3.700a2.500 2.500 0 0 1-5 0c0-1.200.500-1.700 2.500-3.700z" fill="#26242a"/>' },
  tile: { name: '기와', icon: '<path d="M4 20c0-8 4-13 10-13s10 5 10 13h-4c0-5-2-8-6-8s-6 3-6 8z" fill="#5d6876"/><path d="M4 20c0-8 4-13 10-13v5c-4 0-6 3-6 8z" fill="#7d8998"/>' },
  tatami: { name: '다다미', icon: '<path d="m3 15 12-8 10 6-12 9z" fill="#c9cf86"/><path d="m3 15 10 7v3L3 18z" fill="#4f7d4a"/><path d="m25 13-12 9v3l12-9z" fill="#3f6a3d"/><path d="m8 12 10 6" stroke="#a9b065"/>' },
  iron: { name: '철광석', icon: '<path d="m3 20 4-10 8-4 8 5 2 8-5 6H8z" fill="#7d4a37"/><path d="m7 10 8-4 8 5-9 4z" fill="#a8664a"/><path d="m9 17 4-3 3 4-4 3z" fill="#8d9cb0"/><path d="m17 14 4-1 1 4-4 1z" fill="#5c6676"/>' },
  coal: { name: '석탄', icon: '<path d="m3 20 4-10 8-4 8 5 2 8-5 6H8z" fill="#2c2d33"/><path d="m7 10 8-4 8 5-9 4z" fill="#62646d"/><path d="m14 15 9-4 2 8-6 2z" fill="#43454d"/><path d="m8 18 3-1 1 3" fill="none" stroke="#8a8d98" stroke-width="1.500"/>' },
  salt: { name: '소금', icon: '<path d="m3 13 7-4 7 4v8l-7 4-7-4z" fill="#f0d5cd"/><path d="m3 13 7-4 7 4-7 4z" fill="#ffffff"/><path d="m10 17 7-4v8l-7 4z" fill="#dcb6ac"/><path d="m15 7 5-3 5 3v7l-5 3-5-3z" fill="#f7e6e0"/><path d="m15 7 5-3 5 3-5 3z" fill="#ffffff"/><path d="m20 10 5-3v7l-5 3z" fill="#e2c3ba"/>' },
  steel: { name: '강철', icon: '<path d="M3 12 16 3l9 3-13 9z" fill="#cdd9e3"/><path d="m12 15 13-9v2.500l-13 9z" fill="#8fa3b5"/><path d="m9 16.500 13-8v5.500L9 22z" fill="#5c6e80"/><path d="m9 22 13-8 3 1-13 8z" fill="#b5c4d1"/><path d="m12 23 13-8v2.500l-13 8z" fill="#7d91a3"/><path d="m3 12 9 3v2.500l-3-1V22l3 1v2.500L3 22.500V20l3 1v-5.500l-3-1z" fill="#a9bccb"/>' },
  copper: { name: '구리', icon: '<path d="m3 20 4-10 8-4 8 5 2 8-5 6H8z" fill="#c8763a"/><path d="m7 10 8-4 8 5-9 4z" fill="#eda86c"/><path d="m8 18 4-3 3 4-4 3z" fill="#4f9a86"/><path d="m18 14 4-1 1 4-4 1z" fill="#6fb8a2"/>' },
  silver: { name: '은', icon: '<path d="m1 21 4-7h10l4 7v4H1z" fill="#97a3b0"/><path d="M5 14h10l4 7H1z" fill="#e9eef4"/><path d="m9 11 4-7h10l4 7v4H15z" fill="#8894a2"/><path d="M13 4h10l4 7H9z" fill="#dfe6ee"/>' },
  gold: { name: '금', icon: '<path d="m1 21 4-7h10l4 7v4H1z" fill="#c8922a"/><path d="M5 14h10l4 7H1z" fill="#ffd968"/><path d="m9 11 4-7h10l4 7v4H15z" fill="#b8811e"/><path d="M13 4h10l4 7H9z" fill="#f7c948"/>' },
  jade: { name: '옥', icon: '<path fill-rule="evenodd" d="M14 4a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 6.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z" fill="#4f9f7a"/><path d="M6.500 14A7.500 7.500 0 0 1 14 6.500" fill="none" stroke="#b5ecca" stroke-width="2" stroke-linecap="round"/><path d="M22 14a8 8 0 0 1-8 8" fill="none" stroke="#38785c" stroke-width="2" stroke-linecap="round"/>' },
  gem: { name: '보석', icon: '<path d="M8 5h12l6 7-12 13L2 12z" fill="#2f9a68"/><path d="M8 5 2 12h7l5-7zM20 5l6 7h-7l-5-7z" fill="#8fe6b9"/><path d="M9 12h10l-5 13z" fill="#62cc99"/><path d="M14 5 9 12h10z" fill="#c4f5da"/>' },
  hide: { name: '가죽', icon: '<path d="M8 3c2 2 10 2 12 0l1 5 4 1-2 5 2 6-5 1-2 4c-2-1-6-1-8 0l-2-4-5-1 2-6-2-5 4-1z" fill="#b5793f"/><path d="M10 7c2 1 6 1 8 0l1 6-1 7c-2-1-6-1-8 0l-1-7z" fill="#d6a567"/>' },
  silk: { name: '비단', icon: '<path d="M6 6h13v14H6z" fill="#d8443a"/><path d="M6 6h4v14H6z" fill="#b8332b"/><path d="M19 9c4 0 5 3 4 6s0 6 2 8c-5 1-9-1-9-6z" fill="#ee6a55"/><path d="M12 10h5M12 14h5" stroke="#ffd45e" stroke-width="1.500"/>' },
  carpet: { name: '융단', icon: '<path d="M4 6h20v16H4z" fill="#a8323a"/><path d="M6.500 8.500h15v11h-15z" fill="none" stroke="#f0c65c" stroke-width="1.500"/><path d="m14 9.500 5 4.500-5 4.500L9 14z" fill="#2f7fa8"/><path d="m14 12 2 2-2 2-2-2z" fill="#f3e3c0"/><path d="M4 6v16M24 6v16" stroke="#f3e3c0" stroke-width="2" stroke-dasharray="1.500 1.500"/>' },
  marble: { name: '대리석', icon: '<path d="m3 11 11-6 11 5-11 6z" fill="#ffffff"/><path d="m3 11 11 5v8L3 18z" fill="#d9d5cc"/><path d="m25 10-11 6v8l11-7z" fill="#bcb8b0"/><path d="M8 10c3-1 5 1 9-1M6 15c2 1 3 3 6 4M17 19c2-2 4-2 6-5" fill="none" stroke="#8f9aa8"/>' },
  papyrus: { name: '파피루스', icon: '<path d="M7 5h13v17H7z" fill="#e2cd8f"/><path d="M9 5v17M12 5v17M15 5v17M18 5v17" stroke="#cbb271"/><path d="M5 3h17a2 2 0 0 1 0 4H5a2 2 0 0 1 0-4zM5 21h17a2 2 0 0 1 0 4H5a2 2 0 0 1 0-4z" fill="#b89a55"/><path d="M10 11h7M10 14h5M10 17h7" stroke="#7a4d2b" stroke-width="1.500"/>' },
  glass: { name: '색유리', icon: '<path d="M5 25V13a9 9 0 0 1 18 0v12z" fill="#3d3a40"/><path d="M7 23v-6h6v6z" fill="#3f7fc4"/><path d="M15 23v-6h6v6z" fill="#d8443a"/><path d="M7 15v-2a7 7 0 0 1 6-7v9z" fill="#e8a83a"/><path d="M21 15v-2a7 7 0 0 0-6-7v9z" fill="#46a06a"/>' },
  cloth: { name: '옷감', icon: '<path d="M5 8h15a3 3 0 0 1 0 6H5z" fill="#c8443a"/><path d="M5 14h15v9H5z" fill="#d9584c"/><path d="M5 17h15v2.500H5z" fill="#f0c65c"/><circle cx="20" cy="11" r="3" fill="#f7f0de"/><circle cx="20" cy="11" r="1.200" fill="#c8443a"/><path d="M5 23h15" stroke="#f7f0de" stroke-width="1.500" stroke-dasharray="1.500 1.500"/>' },
  brick: { name: '벽돌', icon: '<path d="m3 15 13-6 9 4-13 7z" fill="#d97f5c"/><path d="m3 15 9 5v6l-9-5z" fill="#b5513a"/><path d="m12 20 13-7v6l-13 7z" fill="#9c4330"/><path d="m8 7 9-4 7 3-9 4z" fill="#e39a78"/><path d="m8 7 7 3v4L8 11z" fill="#b5513a"/><path d="m15 10 9-4v4l-9 4z" fill="#9c4330"/>' },
  alpaca: { name: '알파카 털', icon: '<circle cx="14" cy="15" r="10" fill="#e9d3ae"/><path d="M5 12c5-3 13-3 18 1M4.500 17c6-4 14-3 19 1M8 23c1-7 4-13 9-17M15 25c0-7 2-12 6-16" fill="none" stroke="#c79f6a" stroke-width="1.500"/><path d="M21 22c2 2 4 1 5-1" fill="none" stroke="#c79f6a" stroke-width="2" stroke-linecap="round"/>' },
  gzhel: { name: '그젤 도자기', icon: '<path d="M20 12c5-1 5 7 0 8" fill="none" stroke="#dbe5f0" stroke-width="2.200"/><path d="m7 15-4.500-3.500" stroke="#dbe5f0" stroke-width="2.600" stroke-linecap="round"/><path d="M9 10h10c3 3 4 6 4 9 0 4-3 6-9 6s-9-2-9-6c0-3 1-6 4-9z" fill="#f7fafd"/><path d="M8.500 10c1-3 10-3 11 0z" fill="#3a66b4"/><circle cx="14" cy="6.500" r="1.600" fill="#3a66b4"/><path d="M5.500 21c4 2 13 2 17 0" fill="none" stroke="#3a66b4" stroke-width="1.500"/><path d="M14 12.500c2 0 2 2 1.200 2.800 1.300-.300 2.800.700 2 2.300-.700 1.500-2.200.800-3.200-.100-1 .900-2.500 1.600-3.200.100-.800-1.600.700-2.600 2-2.300-.800-.800-.800-2.800 1.200-2.800z" fill="#3a66b4"/><circle cx="14" cy="16" r="1" fill="#f7fafd"/>' },
  rocker: { name: '흔들의자', icon: '<path d="M3 22c6 5 16 5 22 0" fill="none" stroke="#7a4d2b" stroke-width="2.200" stroke-linecap="round"/><path d="M8.500 16 8 24M19.500 16l.500 8" stroke="#a9682f" stroke-width="2"/><path d="M6 3c0 6 1 9 2.500 13" fill="none" stroke="#a9682f" stroke-width="2.600" stroke-linecap="round"/><path d="M9.500 4c0 5 .500 8 1.800 11" fill="none" stroke="#c98a4a" stroke-width="1.500"/><path d="M6 3h4M7 10h13v6" fill="none" stroke="#a9682f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 14.500h12.500v3H8z" fill="#c8443a"/><path d="M8 14.500h12.500v1H8z" fill="#e8705c"/>' },
  opal: { name: '오팔', icon: '<path d="M14 3c6.500 0 10.500 5 10.500 11S20.500 25 14 25 3.500 20 3.500 14 7.500 3 14 3z" fill="#dff0ee"/><path d="M8 8c3-3 7-3 9-1l-4 6-6-1z" fill="#7fd8d0"/><path d="m17 7 5 4-1 6-8-4z" fill="#f6a8c4"/><path d="m7 12 6 1 1 7-5 2c-3-2-4-6-2-10z" fill="#8fb4f0"/><path d="m13 13 8 4-3 5-4 1z" fill="#ffd27a"/><path d="m11 10 5 1-1 4-4-1z" fill="#a8eab0"/><path d="M9 7c2-2 4-2 5-2" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>' },
  // 밭에서 거두는 것(crops.js)
  rice: { name: '벼', icon: '<path d="M9 26c1-8 3-13 6-19M14 26c0-7 1-11 3-15M19 26c0-6 0-9 1-12" fill="none" stroke="#b9a24a" stroke-width="1.600"/><path d="M15 7c-4-3-8-2-10 1 3 2 7 2 10-1zM17 11c1-5 4-7 8-7 0 4-3 7-8 7zM14.500 8c-2-1-5 1-6 5 3 0 5-2 6-5zM20 14c0-3 2-5 6-5 0 3-2 5-6 5z" fill="#edb93f"/><path d="M9 20h11v3H9z" fill="#8a5c34"/>' },
  wheat: { name: '밀', icon: '<path d="M14 26V9" stroke="#b98f3c" stroke-width="1.800"/><path d="M14 2c2 2 2 5 0 7-2-2-2-5 0-7zM14 9c1-3 3-4 6-4 0 3-3 5-6 5zM14 9c-1-3-3-4-6-4 0 3 3 5 6 5zM14 14c1-3 3-4 6-4 0 3-3 5-6 5zM14 14c-1-3-3-4-6-4 0 3 3 5 6 5zM14 19c1-3 3-4 6-4 0 3-3 5-6 5zM14 19c-1-3-3-4-6-4 0 3 3 5 6 5z" fill="#ecc05c"/>' },
  corn: { name: '옥수수', icon: '<path d="M14 2c5 3 6 13 3 20h-6C8 15 9 5 14 2z" fill="#f5c93f"/><path d="M10.500 8h7M10 12h8M10 16h8M11 5h6M14 3v18M11.500 5v16M16.500 5v16" stroke="#d99f26" stroke-width=".8"/><path d="M14 26C7 25 5 17 7 11c4 3 6 8 7 15zM14 26c7-1 9-9 7-15-4 3-6 8-7 15z" fill="#79ad4a"/>' },
  potato: { name: '감자', icon: '<path d="M6 9c5-5 13-4 16 2s1 13-6 14S2 17 6 9z" fill="#c79a62"/><path d="M8 9c4-3 9-3 12 0-4 0-8 1-11 5-2-1-2-3-1-5z" fill="#ddb680"/><path d="M11 17h2M17 13h2M16 20h2" stroke="#8f6b40" stroke-width="1.600" stroke-linecap="round"/>' },
  cotton: { name: '목화', icon: '<path d="M14 26v-8" stroke="#8a5c34" stroke-width="2"/><circle cx="9.500" cy="12" r="5" fill="#ffffff"/><circle cx="18.500" cy="12" r="5" fill="#f3efe4"/><circle cx="14" cy="8" r="5" fill="#ffffff"/><circle cx="14" cy="14" r="4.500" fill="#e9e4d6"/><path d="M14 21c-5 0-8-2-9-6 4 0 7 1 9 6zM14 21c5 0 8-2 9-6-4 0-7 1-9 6z" fill="#8a6a42"/>' },
  sunflower: { name: '해바라기', icon: '<path d="m14 1 2.500 5 5-3-.5 5.500 6 .5-4 4.500 4 4.500-6 .5.5 5.500-5-3L14 27l-2.500-5-5 3 .5-5.500-6-.5 4-4.500L1 10l6-.5L6.500 4l5 2z" fill="#f7c32e"/><circle cx="14" cy="14" r="6" fill="#6b4428"/><path d="M11 12h1M14 11h1M17 13h1M12 15h1M15 16h1M14 13.500h1" stroke="#a9763f" stroke-width="1.400" stroke-linecap="round"/>' },
  tulip: { name: '튤립', icon: '<path d="M14 26V14" stroke="#5f9a48" stroke-width="2"/><path d="M14 25c-5 0-8-4-8-10 5 1 8 5 8 10zM14 25c4-1 7-3 8-8-5 0-8 3-8 8z" fill="#79ad5b"/><path d="M8 3c2 1 3 2 3 4 1-3 2-4 3-5 1 1 2 2 3 5 0-2 1-3 3-4 1 7 0 13-6 13S7 10 8 3z" fill="#e8413c"/><path d="M14 2c2 3 3 9 0 14-3-5-2-11 0-14z" fill="#f77a6c"/>' },
  tealeaf: { name: '찻잎', icon: '<path d="M14 26V13" stroke="#5f8a3a" stroke-width="1.800"/><path d="M14 14C10 11 10 5 14 1c4 4 4 10 0 13z" fill="#a9d650"/><path d="M13.500 19C7 20 3 16 2 10c6-1 11 3 11.500 9zM14.500 19c6.500 1 10.500-3 11.500-9-6-1-11 3-11.500 9z" fill="#5f9a3f"/><path d="M4 11.500c4 1 7 3 9 7M24 11.500c-4 1-7 3-9 7" fill="none" stroke="#8fbf4e"/>' },
  grape: { name: '포도', icon: '<path d="M14 7V2" stroke="#7a4d2b" stroke-width="2"/><path d="M14 6c4-4 8-3 10 0-3 3-7 3-10 0z" fill="#79ad4a"/><path d="M8 7a3.200 3.200 0 1 0 0 .1zM14 7" fill="#6a3f8c"/><circle cx="8.500" cy="10" r="3.300" fill="#7d4fa3"/><circle cx="14" cy="10" r="3.300" fill="#6a3f8c"/><circle cx="19.500" cy="10" r="3.300" fill="#7d4fa3"/><circle cx="11" cy="15" r="3.300" fill="#5b3478"/><circle cx="17" cy="15" r="3.300" fill="#7d4fa3"/><circle cx="14" cy="20" r="3.300" fill="#6a3f8c"/><path d="M12.500 9h1M18 9h1M9.500 14h1" stroke="#c9a9e0" stroke-width="1.400" stroke-linecap="round"/>' },
  mandarin: { name: '귤', icon: '<circle cx="14" cy="16" r="10" fill="#f28a1e"/><path d="M6 13c2-4 7-6 11-5-4 1-8 4-9 8-2 0-2.500-1.500-2-3z" fill="#f9b254"/><path d="M14 7c1-4 5-6 9-5-1 4-5 6-9 5z" fill="#5f9a3f"/><path d="M14 8V5" stroke="#6b4c34" stroke-width="1.800"/>' },
  olive: { name: '올리브', icon: '<path d="M4 4c8 2 14 8 19 20" fill="none" stroke="#8a7a56" stroke-width="1.600"/><path d="M9 6c2-4 7-4 10-2-2 4-7 5-10 2zM8 7c-4 1-6 5-5 9 4-1 6-5 5-9zM17 13c3-3 7-3 10 0-3 3-7 3-10 0z" fill="#9db08a"/><ellipse cx="12" cy="17" rx="4" ry="5" fill="#7d8a3f"/><ellipse cx="18" cy="22" rx="3.500" ry="4.500" fill="#4b3a55"/><path d="M10.500 14.500c.5-1 1.500-1.500 2.500-1.500" stroke="#c9d08a" stroke-width="1.300" fill="none"/>' },
  coffee: { name: '커피콩', icon: '<path d="M5 12c2-7 11-9 14-5s0 12-6 14S3 19 5 12z" fill="#7a4a2c"/><path d="M18 6c-3 1-3 5-6 7s-6 3-6 7" fill="none" stroke="#4a2c1a" stroke-width="1.800"/><path d="M15 19c1-4 7-6 10-3s0 9-4 10-7-3-6-7z" fill="#8f5a36"/><path d="M24 15c-2 1-2 4-4 5s-4 2-4 4" fill="none" stroke="#5a361f" stroke-width="1.500"/>' },
  lavender: { name: '라벤더', icon: '<path d="M8 26c1-6 2-9 4-13M14 26V12M20 26c-1-6-2-9-4-13" fill="none" stroke="#7f9a6c" stroke-width="1.500"/><path d="M8 13c-2-3-2-7 0-10 2 3 3 7 3 10zM14 12c-2-3-2-8 0-11 2 3 2 8 0 11zM20 13c2-3 2-7 0-10-2 3-3 7-3 10z" fill="#8a6cc4"/><path d="M8 4v7M14 2v9M20 4v7" stroke="#b9a0ea" stroke-width="1.300" stroke-dasharray="1.500 1.500"/><path d="M9 20h10v2.500H9z" fill="#c8a0c8"/>' },
  date: { name: '대추야자', icon: '<path d="M14 2v7M14 5 8 11M14 5l6 6" stroke="#c9a45c" stroke-width="1.700" fill="none"/><ellipse cx="7.500" cy="16" rx="3.500" ry="5.500" fill="#8a4a1e"/><ellipse cx="14" cy="15" rx="3.500" ry="5.500" fill="#a5521e"/><ellipse cx="20.500" cy="16" rx="3.500" ry="5.500" fill="#8a4a1e"/><ellipse cx="11" cy="21" rx="3.500" ry="5" fill="#b9682a"/><ellipse cx="17" cy="21" rx="3.500" ry="5" fill="#a5521e"/><path d="M10 18.500c0-1 .5-1.500 1-1.500M13 12.500c0-1 .5-1.500 1-1.500" stroke="#e8a86a" stroke-width="1.200" fill="none"/>' },
};
const MONEY_ICON = '<circle cx="14" cy="14" r="10" fill="#d9a53a"/><circle cx="14" cy="14" r="8" fill="#f0c65c"/><path d="m14 8 1.800 3.900 4.200.500-3.100 2.900.800 4.200-3.700-2.100-3.700 2.100.800-4.200L8 12.400l4.200-.500z" fill="#a8761f"/>';
const nameOf = (id) => ITEMS[id]?.name || '돈';
const iconOf = (id) => ITEMS[id]?.icon || MONEY_ICON;

// 만들 수 있는 것. group: 'tool' 도구, 'ride' 탈것(성능은 rides.js의 RIDES), 'work' 일터와 창고, 'home' 집, 'place' 편의시설, 'wonder' 나라의 명소(wonders.js가 넣는다. land: 지을 수 있는 나라), 'office' 나라마다 하나인 관저(offices.js가 넣는다), 'decor' 꾸미기, needs: 드는 재료, months: 걸리는 달 수, seconds: 만드는 모습을 보는 시간(초)
// plan: 설계도가 있어야 하는 나라, size: 심을 때 차지하는 반지름(집은 homes.js의 HOME_SIZE), after: 먼저 있어야 하는 도구(이것이 그 도구를 대신한다), at: 이 일터 곁에서만 만든다(철광석이 드는 도구는 모두 대장간)
// yields: 이웃이 일하면 쌓이는 것 { item 물건, month 한 달에 몇 개, keep 문 앞에 쌓아두는 한도, alone 일하는 이웃 없이도 저절로 쌓이는지 }, keeps: 창고의 칸 수, lay: 자리를 고르지 않고 걸어가면서 까는 길의 종류(roads.js의 WAYS), room: 가지면 늘어나는 가방 칸 수. 이웃과 창고는 town.js에 있다.
// yields에 더 적을 수 있는 것: self 이웃이 없어도 기계가 해내는 몫(1이면 한 사람 몫), uses 하나 만들 때마다 가까운 창고와 일터에서 꺼내 쓰는 재료 { 물건: 개수 }, piped 일손 없이도 관을 타고 창고까지 가는지, most 창고 하나에 모아두는 한도(uses가 있으면 창고를 모두 합쳐서. 그만큼 쌓이면 쉰다)
// field: 이것이 있는 곳에만 짓는지('wood' 숲, 'stone' 돌산, 'iron' 철산, 'oil' 유전. works.js의 FIELDS), clears: 걸리는 나무와 바위를 치우고 짓는지, span: 길을 몇 토막 깔 때마다 needs가 한 번 드는지
// first: 먼저 만들어야 하는 도구, pens: 목장에 둘 수 있는 동물 수, stalls: 마구간에 둘 수 있는 말의 수(창고끼리 짐도 나른다. packs.js). yields의 herd는 거기 사는 동물만큼 모인다는 뜻이다(ranch.js).
// foot: 산기슭에만 짓는지, burns: 가까운 창고에서 조금씩 꺼내 쓰는 것 { item, month 한 달에 몇 개, boost 그동안 몇 배로 모으는지 }, power: 둘레의 일터를 모두 돕는 발전소인지. 광산의 yields에는 item 대신 plus(몇 배로 캐는지)가 있고, 무엇이 나는지는 mines.js가 정한다.
// base: 먼저 이만큼 키워야 하는 건물 { kind, tier }, on: 만들기 화면에서 만들지 않고 이 건물 위에서 조립한다(GROWS), pad: 헬기장인지. 헬리콥터는 heli.js에 있다. about(건물): 지은 다음의 소개가 effect와 다르면 그 말
// chain: 다 지으면 그 끝에서 이어 짓는지(담장), over: 길 위에도 세우는지(마을 문), faces: 이만큼(키) 가까운 길 쪽을 보고 서는지
// tab: 만들기 화면에서 group과 다른 묶음에 보일 때, trucks: 차고에 있는 짐차 수, rail: 기차역인지. 짐차와 기차는 haul.js에 있다.
// shore: 물가에만 짓는지, ships: 항구에 있는 배의 수(harbor.js), planes: 공항에 있는 비행기의 수(airport.js)
// bus: 버스 정류장인지(bus.js), loud: 가까이 살면 시끄러운 일터인지(town.js의 cozyOf)
// soil: 밭인지. 무엇이 나는지는 심은 것에 따라 다르다(crops.js), treat: 창고에 있으면 조금씩 꺼내 쓰고 더 잘 돌아가는 것 { items 그 가운데 아무거나, month 한 달에 몇 개, boost 몇 배로 모으는지(편의시설은 두 가지로 친다), on과 off 있을 때와 없을 때 건물 창에 적는 말 }
// city: 마을이 이만큼 커야 짓거나 키운다(town.js의 STAGES에서 몇 번째인지), nations: 의뢰를 모두 끝낸 나라가 몇이어야 하는지, sells: 이웃에게 파는 것들(true면 무엇이든), open: 처음부터 모두 내놓는지, firm: 가까운 일터를 거드는 빌딩인지, local: 나라의 모습을 고를 수 없는지(city.js), fun: 편의시설 몇 가지로 치는지(없으면 하나)
const RECIPES = {
  axe: {
    group: 'tool', name: '돌도끼', called: '돌도끼를', effect: '돌을 묶었을 뿐인데 제법 잘 베여요', needs: { wood: 3, stone: 2 }, months: 0.5, takes: '보름', seconds: 2.6,
    icon: '<path d="M6 25 17 9l3 2L9 26z" fill="#a9763f"/><path d="M13 4c5-2 10 0 12 5l-5 5-8-6z" fill="#a4a7ab"/><path d="M13 4c5-2 10 0 12 5l-3 1c-2-3-5-4-9-3z" fill="#d3d6d9"/>',
  },
  pick: {
    group: 'tool', name: '돌곡괭이', called: '돌곡괭이를', effect: '바위도 철광석도 톡톡. 모험은 여기서부터예요', needs: { wood: 3, stone: 3 }, months: 0.5, takes: '보름', seconds: 2.6,
    icon: '<path d="M5 24 17 9l3 2L8 26z" fill="#a9763f"/><path d="M6 6c8-4 17 1 19 12-4-6-8-9-13-9z" fill="#a4a7ab"/><path d="M6 6c8-4 17 1 19 12-3-7-9-11-19-12z" fill="#d3d6d9"/>',
  },
  ironaxe: {
    group: 'tool', name: '쇠도끼', called: '쇠도끼를', effect: '두 번이면 나무가 넘어가요. 나무들이 긴장해요', needs: { iron: 3, wood: 3 }, months: 1, takes: '한 달', seconds: 3.4, after: 'axe', at: 'forge',
    icon: '<path d="M5 26 16 8l3 2L8 27z" fill="#8a5c34"/><path d="M12 3c6-2 12 1 14 7l-6 6-9-7z" fill="#5c6676"/><path d="M12 3c6-2 12 1 14 7l-3 1c-2-4-6-6-11-5z" fill="#e3e8ec"/><path d="m14 8 4 3-1.500 2.500-4-3z" fill="#c8323c"/>',
  },
  ironpick: {
    group: 'tool', name: '쇠곡괭이', called: '쇠곡괭이를', effect: '바위가 두부처럼 깨져요. 얼음벽도 찍고 올라요', needs: { iron: 3, wood: 3 }, months: 1, takes: '한 달', seconds: 3.4, after: 'pick', at: 'forge',
    icon: '<path d="M5 25 16 9l3 2L8 27z" fill="#8a5c34"/><path d="M4 6C13 1 24 7 26 20 21 13 16 9 10 9z" fill="#5c6676"/><path d="M4 6C13 1 24 7 26 20 22 11 15 6 4 6z" fill="#e3e8ec"/><path d="m14.500 8 4 3-1.500 2.500-4-3z" fill="#c8323c"/>',
  },
  goldaxe: {
    group: 'tool', name: '금도끼', called: '금도끼를', effect: '산신령도 탐낼 도끼예요. 한 번이면 쿵', needs: { gold: 8, wood: 3 }, months: 1.5, takes: '한 달 반', seconds: 3.6, after: 'ironaxe', at: 'forge',
    icon: '<path d="M5 26 16 8l3 2L8 27z" fill="#6b4428"/><path d="M12 3c6-2 12 1 14 7l-6 6-9-7z" fill="#d99a1e"/><path d="M12 3c6-2 12 1 14 7l-3 1c-2-4-6-6-11-5z" fill="#ffe08a"/><path d="m14 8 4 3-1.500 2.500-4-3z" fill="#3fb27f"/>',
  },
  gempick: {
    group: 'tool', name: '보석 곡괭이', called: '보석 곡괭이를', effect: '예뻐서 휘두르기가 아까워요. 그래도 한 번이면 와르르', needs: { gem: 8, wood: 3 }, months: 1.5, takes: '한 달 반', seconds: 3.6, after: 'ironpick', at: 'forge',
    icon: '<path d="M5 25 16 9l3 2L8 27z" fill="#6b4428"/><path d="M4 6C13 1 24 7 26 20 21 13 16 9 10 9z" fill="#2f9a68"/><path d="M4 6C13 1 24 7 26 20 22 11 15 6 4 6z" fill="#b5f0d2"/><path d="m14.500 8 4 3-1.500 2.500-4-3z" fill="#f0c65c"/>',
  },
  knife: {
    group: 'tool', name: '쇠칼', called: '쇠칼을', effect: '동물을 잡아 가죽을 얻어요. 칼끝은 늘 조심해요', needs: { iron: 3, wood: 2 }, months: 1, takes: '한 달', seconds: 3, at: 'forge',
    icon: '<path d="M4 25 10 17l3 3-7 6z" fill="#8a5c34"/><path d="m9 15 6 6-2 1-5-5z" fill="#e6d3a4"/><path d="M11 17C14 10 19 5 25 3c0 7-4 13-11 17z" fill="#a9b4c0"/><path d="M11 17C14 10 19 5 25 3 21 9 18 14 12.500 18.500z" fill="#e3e8ec"/>',
  },
  saddle: {
    group: 'tool', name: '안장', called: '안장을', effect: '야생마를 길들여 타요. 말이 먼저 반할 안장이에요', needs: { hide: 6, wood: 2, iron: 2 }, months: 1.5, takes: '한 달 반', seconds: 3.4, at: 'forge',
    icon: '<path d="M3 9c4 5 14 5 19-2 2 0 3 2 2 4-2 3-3 5-3 8H8c0-4-3-6-5-7z" fill="#9a5a2c"/><path d="M3 9c4 5 14 5 19-2l1 1c-5 7-16 7-20 3z" fill="#c98548"/><path d="M12 18h5l-1 5h-3z" fill="#7a4322"/><path d="M11.500 23h6v3h-6z" fill="none" stroke="#a9b4c0" stroke-width="1.500"/>',
  },
  sack: {
    group: 'tool', name: '큰 가방', called: '큰 가방을', effect: '아직도 더 들어가요? 네, 더 들어가요', needs: { cloth: 10, hide: 2 }, months: 1, takes: '한 달', seconds: 3, room: 4,
    icon: '<path d="M7 9c0-5 3-7 7-7s7 2 7 7l2 14c0 2-1 3-3 3H8c-2 0-3-1-3-3z" fill="#b5793f"/><path d="M8 9c1-3 3-4 6-4s5 1 6 4l1 3c-4 2-10 2-14 0z" fill="#d6a567"/><path d="M9 16h10v7H9z" fill="#c8443a"/><path d="M9 18h10v2H9z" fill="#f0c65c"/><path d="M12.500 11h3v4h-3z" fill="#5f4129"/>',
  },
  backpack: {
    group: 'tool', name: '가죽 배낭', called: '가죽 배낭을', effect: '주머니가 하도 많아서 뭘 넣었는지 까먹어요', needs: { hide: 12, cloth: 12 }, months: 1.5, takes: '한 달 반', seconds: 3.2, after: 'sack', room: 6,
    icon: '<path d="M7 9c0-5 3-7 7-7s7 2 7 7l2 14c0 2-1 3-3 3H8c-2 0-3-1-3-3z" fill="#8a4f28"/><path d="M8 9c1-3 3-4 6-4s5 1 6 4l1 3c-4 2-10 2-14 0z" fill="#b5703a"/><path d="M9 16h10v7H9z" fill="#a8622f"/><path d="M9 18h10v1.500H9z" fill="#e6c98a"/><path d="M2 14h4v9H3.500zM22 14h4l-1.500 9H22z" fill="#6f3d1e"/><path d="M12.500 11h3v4h-3z" fill="#e6c98a"/>',
  },
  ironpack: {
    group: 'tool', name: '쇠테 배낭', called: '쇠테 배낭을', effect: '바위를 넣어도 안 찢어져요. 어깨는 조금 찢어질 것 같아요', needs: { hide: 18, silk: 6, iron: 4 }, months: 2, takes: '두 달', seconds: 3.6, after: 'backpack', at: 'forge', room: 6,
    icon: '<path d="M6 8c0-4 3-6 8-6s8 2 8 6l1 15c0 2-1 3-3 3H8c-2 0-3-1-3-3z" fill="#3f5f78"/><path d="M7 8c1-3 3-4 7-4s6 1 7 4l1 4c-5 2-11 2-16 0z" fill="#5f8aa6"/><path d="M5.500 14h17v2h-17zM5 21h18v2H5z" fill="#c9d0d8"/><path d="M8.500 4.500h2V26h-2zM17.500 4.500h2V26h-2z" fill="#a9b4c0"/><path d="M12 13h4v5h-4z" fill="#f0c65c"/>',
  },
  jige: {
    group: 'tool', name: '보부상 지게', called: '보부상 지게를', effect: '온 장터를 통째로 지고 다녀요. 지게 작대기는 덤이에요', needs: { wood: 40, hide: 20, carpet: 4 }, months: 3, takes: '석 달', seconds: 4, after: 'ironpack', room: 8,
    icon: '<path d="M7 27 11 2M21 27 17 2" stroke="#8a5c34" stroke-width="2.400" stroke-linecap="round"/><path d="M9 9h10M8 21h12" stroke="#8a5c34" stroke-width="2"/><path d="M6 8h16v6H6z" fill="#c8443a"/><path d="M5 14h18v7H5z" fill="#d6a567"/><path d="M8 3h12v5H8z" fill="#5f8aa6"/><path d="M13 3h2v18h-2z" fill="#f4e7c8"/><path d="M5 17h18" stroke="#f4e7c8" stroke-width="1.500"/>',
  },
  rope: {
    group: 'tool', name: '밧줄', called: '밧줄을', effect: '칡덩굴을 꼬아요. 동물은 살살 묶어 데려오고, 바위산은 꽉 잡고 올라요', needs: { wood: 12 }, months: 0.5, takes: '보름', seconds: 2.6,
    icon: '<ellipse cx="13" cy="15" rx="10" ry="9" fill="none" stroke="#a9803a" stroke-width="3.500"/><ellipse cx="13" cy="15" rx="10" ry="9" fill="none" stroke="#e6c98a" stroke-width="1.500" stroke-dasharray="2.500 1.500"/><ellipse cx="13" cy="15.500" rx="6" ry="5" fill="none" stroke="#c79f5a" stroke-width="3"/><path d="M20 21c2 2 4 2 6 1M9 8l8-3 1 4-8 2z" fill="none" stroke="#a9803a" stroke-width="2.500" stroke-linecap="round"/><path d="m10 7 7-2 1 4-7 2z" fill="#8a4f28"/>',
  },
  rod: {
    group: 'tool', name: '낚싯대', called: '낚싯대를', effect: '물가에 서서 던져봐요. 기다리는 것도 재미예요', needs: { wood: 8 }, months: 0.5, takes: '보름', seconds: 2.6,
    icon: '<path d="M4 25 21 4" stroke="#b98449" stroke-width="2" stroke-linecap="round"/><path d="M4 25l5.500-6.800" stroke="#6b4428" stroke-width="3.600" stroke-linecap="round"/><circle cx="11.500" cy="18.500" r="2.700" fill="#8d9399"/><circle cx="11.500" cy="18.500" r="1.100" fill="#3f4650"/><path d="M21 4c3.500 3 4 8 3.500 13.500" fill="none" stroke="#e8edf0" stroke-width="1"/><path d="M22.300 20a2.200 2.200 0 0 1 4.400 0z" fill="#e2402f"/><path d="M22.300 20a2.200 2.200 0 0 0 4.400 0z" fill="#fbf7ea"/>',
  },
  coat: {
    group: 'tool', name: '털옷', called: '털옷을', effect: '눈 덮인 꼭대기도 이 옷이면 포근해요', needs: { hide: 8, cloth: 4 }, months: 1, takes: '한 달', seconds: 3,
    icon: '<path d="M9 5 3 10l2 9 4-1v8h10v-8l4 1 2-9-6-5z" fill="#a8683a"/><path d="M9 5c1 4 9 4 10 0l2 1.500c-1 6-13 6-14 0z" fill="#f4ecd8"/><path d="M8.500 23h11v3.500h-11zM2.500 17l3.500-1 .8 3-3.500 1zM25.500 17 22 16l-.8 3 3.500 1z" fill="#f4ecd8"/><path d="M14 10v13" stroke="#7a4322" stroke-width="1.500"/><circle cx="16.500" cy="14" r="1" fill="#f0c65c"/><circle cx="16.500" cy="18.500" r="1" fill="#f0c65c"/>',
  },
  digger: {
    group: 'ride', name: '포크레인', called: '포크레인을', effect: '나무도 바위도 한 바퀴면 싹! 심은 나무는 조심조심 비켜 가요', needs: { steel: 18, oil: 6, stone: 20 }, months: 5, takes: '다섯 달', seconds: 6, at: 'carworks',
    icon: '<rect x="2" y="20" width="15" height="6.500" rx="3.200" fill="#33302e"/><circle cx="5.500" cy="23.200" r="1.700" fill="#cfd6da"/><circle cx="13.500" cy="23.200" r="1.700" fill="#cfd6da"/><path d="M2 13h14v6H2z" fill="#f2b632"/><path d="M8 6h7v7H8z" fill="#bfe3ea"/><path d="M7 5h9v2H7z" fill="#d3922a"/><path d="M2 13h4v6H2z" fill="#d3922a"/><path d="m15 15 5-10 5 6" fill="none" stroke="#f2b632" stroke-width="2.600" stroke-linejoin="round"/><path d="m25 11-1 6" stroke="#d3922a" stroke-width="2.200"/><path d="M20 16h6.500l-1 5.500-4.500.500c-1.200-2-1.500-4-1-6z" fill="#5a636c"/>',
  },
  car: {
    group: 'ride', name: '자동차', called: '자동차를', effect: '바람이 머리를 빗겨줘요. 차도에서 가장 신나요', needs: { steel: 14, copper: 6, oil: 6, hide: 6 }, months: 8, takes: '여덟 달', seconds: 7, at: 'carworks',
    icon: '<path d="M2 18c0-4 2-5 6-5h4l2 0h6c4 0 6 2 6 5v3H2z" fill="#7fc4b2"/><path d="M9 13V9.500c0-.8.6-1 1.200-.8.6 1.800 1.200 3 1.200 4.300z" fill="#a8642f"/><path d="m17 13-1.800-5.500" stroke="#cfd6da" stroke-width="1.600" stroke-linecap="round"/><path d="M3 14.500 4.500 10h4v3z" fill="#8c5a34"/><path d="M2 21c0-7 10-7 10 0zM16 21c0-7 10-7 10 0z" fill="#f5ecd6"/><circle cx="7" cy="21" r="3.300" fill="#33302e"/><circle cx="21" cy="21" r="3.300" fill="#33302e"/><circle cx="7" cy="21" r="1.500" fill="#cfd6da"/><circle cx="21" cy="21" r="1.500" fill="#cfd6da"/><circle cx="25" cy="15.500" r="1.500" fill="#ffd98a"/>',
  },
  truck: {
    group: 'ride', name: '화물차', called: '화물차를', effect: '집 몇 채는 싣고 떠나요. 배와 비행기에 짐째로 실려 먼저 가 있기도 해요', needs: { steel: 12, wood: 30 }, months: 5, takes: '다섯 달', seconds: 6, at: 'carworks',
    icon: '<path d="M1 20h25v2.500H1z" fill="#3a3f45"/><path d="M1 13h15v7H1z" fill="#b9793f"/><path d="M1 15.200h15M1 17.500h15" stroke="#8a5a30"/><path d="M3 8h6v5H3z" fill="#dcb878"/><path d="M9.500 9.500H14V13H9.500z" fill="#c8553d"/><path d="M17 6h6c2 0 3 2 3.500 7v7.500H17z" fill="#3f7fb5"/><path d="M19 8.500h4c.8 0 1.300 1.500 1.600 4.500H19z" fill="#d8f2fa"/><path d="M17 16h9.500v1.500H17z" fill="#f5ecd6"/><circle cx="6.500" cy="22.500" r="3.200" fill="#33302e"/><circle cx="21" cy="22.500" r="3.200" fill="#33302e"/><circle cx="6.500" cy="22.500" r="1.400" fill="#cfd6da"/><circle cx="21" cy="22.500" r="1.400" fill="#cfd6da"/>',
  },
  paver: {
    group: 'ride', name: '길 까는 차', called: '길 까는 차를', effect: '묵직한 쇠바퀴가 지나가면 길이 돼요. 재료는 차고의 창고에서 꺼내 써요', needs: { steel: 14, copper: 4, stone: 30 }, months: 5, takes: '다섯 달', seconds: 6, at: 'carworks',
    icon: '<path d="M1 25h26v2H1z" fill="#5a5f66"/><circle cx="21" cy="19.500" r="5.500" fill="#9aa4ab"/><circle cx="21" cy="19.500" r="3.600" fill="#cfd6da"/><circle cx="21" cy="19.500" r="1.200" fill="#5a636c"/><circle cx="7" cy="21" r="4" fill="#33302e"/><circle cx="7" cy="21" r="1.800" fill="#cfd6da"/><path d="M2 12h11l3 2v5H11a4.300 4.300 0 0 0-8 0H2z" fill="#e8743c"/><path d="m14 14 7 4.500" stroke="#c2562a" stroke-width="2.600" stroke-linecap="round"/><path d="M4 5h11v2H4z" fill="#f5ecd6"/><path d="M5.500 7v5M13.500 7v5.500" stroke="#c2562a" stroke-width="1.400"/><path d="M6 10h3v2.500H6z" fill="#a8642f"/>',
  },
  raft: {
    group: 'ride', name: '뗏목', called: '뗏목을', effect: '통나무 몇 개면 바다도 건너요. 너무 멀리는 말고요', needs: { wood: 16 }, months: 2, takes: '두 달', seconds: 5,
    icon: '<path d="M14 3v15" stroke="#8a5c34" stroke-width="2"/><path d="M15 4c6 2 7 7 6 11h-6z" fill="#efe3c4"/><path d="M3 18h22v3H3z" fill="#c08a4e"/><path d="M4 21h20v3H4z" fill="#a9763f"/><path d="M8 17v8M20 17v8" stroke="#e6d3a4" stroke-width="1.500"/>',
  },
  sail: {
    group: 'ride', name: '돛단배', called: '돛단배를', effect: '바람이 노를 저어줘요. 짐칸도 넉넉해요', needs: { wood: 14, tatami: 4 }, months: 4, takes: '넉 달', seconds: 6,
    icon: '<path d="M13.500 2v18" stroke="#7a4d2b" stroke-width="2"/><path d="M6 5h15v12H6z" fill="#d8c98f"/><path d="M6 9h15M6 13h15" stroke="#6f8450" stroke-width="1.500"/><path d="M14 1l6 1.500-6 1.500z" fill="#d8443a"/><path d="M2 18l4 2h14l6-3-4 8H7z" fill="#b17b42"/><path d="M2 18l4 2h14l6-3-1 2.500-5 2.500H6l-3.500-2z" fill="#7a4d2b"/>',
  },
  galleon: {
    group: 'ride', name: '큰 범선', called: '큰 범선을', effect: '넓은 대양이 동네 연못처럼 느껴져요', needs: { wood: 20, silk: 6, tatami: 4, tile: 4 }, months: 8, takes: '여덟 달', seconds: 8,
    icon: '<path d="M8 3v17M15 1v19M22 5v15" stroke="#6a3f25" stroke-width="1.500"/><path d="M4 8h8v7H4zM10 8h10v8H10zM19 8h6v6h-6z" fill="#f4ead2"/><path d="M5 4h6v3H5zM11.500 3h7v4h-7z" fill="#d8443a"/><path d="M1 17l3 2h19l4-3-3 9H6z" fill="#9d6638"/><path d="M2 20h23.500l-.5 1.500H2.700z" fill="#dba63c"/><path d="M23 13h4l-1 3h-3z" fill="#4a5360"/>',
  },
  balloon: {
    group: 'ride', name: '열기구', called: '열기구를', effect: '바람이 데려다주는 대로. 산도 바다도 발밑이에요', needs: { silk: 8, wood: 4 }, months: 4, takes: '넉 달', seconds: 6,
    icon: '<path d="M14 1c6 0 9 4 9 9 0 4-3 7-6 9h-6c-3-2-6-5-6-9 0-5 3-9 9-9z" fill="#d8443a"/><path d="M14 1c2.500 0 4 4 4 9s-1.500 7-2.500 9h-3C11.500 17 10 15 10 10s1.500-9 4-9z" fill="#f0c65c"/><path d="M11.500 19.500 12 23M16.500 19.500 16 23" stroke="#8a5c34"/><path d="M11 22.500h6V27h-6z" fill="#b98a4c"/><path d="M11 22.500h6V24h-6z" fill="#8a5c34"/>',
  },
  heli: {
    group: 'ride', name: '헬리콥터', called: '헬리콥터를', effect: '구름이 길을 비켜줘요. 헬기장에서만 뜨고 내려요', needs: { steel: 40, glass: 6, copper: 14, oil: 20, money: 200 }, months: 16, takes: '세 번에 나눠서', seconds: 0, on: 'helipad',
    icon: '<path d="M3 5h22" stroke="#5d6876" stroke-width="2" stroke-linecap="round"/><path d="M14 5v5" stroke="#4a5360" stroke-width="1.500"/><path d="M12 13 1 11.500V14l10 4z" fill="#a9b4c0"/><path d="M1.500 8.500v7" stroke="#4a5360" stroke-width="1.500"/><path d="M10 10h9c4 0 7 4 7 8 0 2-1 3-3 3H13c-3 0-5-2-5-5z" fill="#d8443a"/><path d="M17 11.500h2c3 0 5 3 5.300 6H17z" fill="#bfe3ee"/><path d="M8 25h16M12 21v4M20 21v4" stroke="#4a5360" stroke-width="1.500" stroke-linecap="round"/>',
  },
  forge: {
    group: 'work', loud: true, name: '대장간', called: '대장간을', effect: '뚝딱뚝딱, 쇠도구는 여기서 태어나요', needs: { stone: 20, wood: 14, iron: 2 }, months: 4, takes: '넉 달', seconds: 5.2,
    icon: '<path d="M5 13h3v12H5zM21 13h3v12h-3z" fill="#8a5c34"/><path d="M8 13h13v12H8z" fill="#6a6c6e"/><path d="M6 2h5v9H6z" fill="#a5a6a5"/><path d="M1 14 14 5l13 9z" fill="#5a4a44"/><path d="M9.500 17h5v6h-5z" fill="#ff8a2e"/><path d="M11 19.500h2V23h-2z" fill="#ffd98a"/><path d="M14 17h10l-2 2.500h-2V22h2v3h-6v-3h2v-2.500c-2 0-4-1-4-2.500z" fill="#c9d0d8"/>',
  },
  lumber: {
    group: 'work', loud: true, name: '나무꾼 집', called: '나무꾼 집을', effect: '이름난 숲 어귀에서 이웃이 콧노래를 부르며 느긋하게 나무를 베요. 베는 만큼 숲이 비어요', needs: { wood: 14, stone: 6 }, months: 3, takes: '석 달', seconds: 4.4, field: 'wood', clears: true, yields: { item: 'wood', month: 2, keep: 30 },
    icon: '<path d="M4 13h20v12H4z" fill="#a9763f"/><path d="M4 16h11M4 19h11M4 22h11" stroke="#7a5330"/><path d="M15 13h9v12h-9z" fill="#5f4129"/><path d="M1 14 14 4l13 10z" fill="#5d7350"/><circle cx="17.500" cy="22.500" r="2.300" fill="#e0bd86"/><circle cx="22" cy="22.500" r="2.300" fill="#e0bd86"/><circle cx="19.800" cy="18.600" r="2.300" fill="#e0bd86"/><path d="M7 18h4v7H7z" fill="#5f4129"/>',
  },
  patch: {
    group: 'work', name: '밭', called: '밭을', effect: '땅마다 좋아하는 씨앗이 따로 있어요. 철이 되면 한꺼번에 익어요', needs: { wood: 12, seed: 3 }, months: 1, takes: '한 달', seconds: 3.6, soil: true, yields: { soil: true, month: 24, keep: 40 },
    icon: '<path d="M1 25 6 9h16l5 16z" fill="#8a6643"/><path d="M8.500 9 5 25M12.500 9 11 25M16.500 9l2 16M20 9l5 16" stroke="#6b4c30" stroke-width="1.300"/><path d="M7 14c-3-1-3-4-2-6 2 1 3 3 2 6zM7 14c2-1 4-3 3-6-2 1-3 3-3 6zM14 15c-3-1-4-5-2-8 2 2 3 5 2 8zM14 15c3-1 4-5 2-8-2 2-3 5-2 8zM21 14c-2-1-4-3-3-6 2 1 3 3 3 6zM21 14c3-1 3-4 2-6-2 1-3 3-2 6z" fill="#8fc24a"/><path d="M10 22c-3-1-4-4-2-7 2 2 3 4 2 7zM10 22c3-1 4-4 2-7-2 2-3 4-2 7zM19 22c-3-1-4-4-2-7 2 2 3 4 2 7zM19 22c3-1 4-4 2-7-2 2-3 4-2 7z" fill="#a9d65a"/>',
  },
  quarry: {
    group: 'work', loud: true, name: '채석장', called: '채석장을', effect: '깡깡! 이름난 돌산 발치에서 이웃이 정 하나로 천천히 돌을 캐요. 캐는 만큼 산이 낮아져요', needs: { wood: 14, stone: 10 }, months: 3, takes: '석 달', seconds: 4.4, field: 'stone', clears: true, yields: { item: 'stone', month: 1.8, keep: 30 },
    icon: '<path d="M2 25V8l5-3 6 2v6h5v6h5v6z" fill="#969899"/><path d="M2 8l5-3 6 2-5 2zM8 13h10l-1 2H8zM13 19h10l-1 2h-9z" fill="#cfccc2"/><path d="M8 9v16M13 15v10" stroke="#7d7e7d"/><path d="M25 25 20 3M16 3h9" stroke="#8a5c34" stroke-width="1.800"/><path d="M17 3v5" stroke="#e6d3a4"/><path d="M14.500 8h5v4h-5z" fill="#c0beb6"/>',
  },
  loom: {
    group: 'work', name: '베 짜는 집', called: '베 짜는 집을', effect: '달칵달칵, 실이 옷감이 되는 집이에요', needs: { wood: 16, seed: 4 }, months: 4, takes: '넉 달', seconds: 4.8, yields: { item: 'cloth', month: 2, keep: 20 }, treat: { items: ['cotton'], month: 2, boost: 1.5, on: '목화솜이 넉넉해서 베틀이 신났어요', off: '창고에 목화가 있으면 훨씬 술술 짤 텐데요' },
    icon: '<path d="M4 14h20v11H4z" fill="#efe2c8"/><path d="M1 15 14 4l13 11z" fill="#b5694a"/><path d="M6 25V16M15 25V16" stroke="#8a5c34" stroke-width="1.500"/><path d="M7 16.500h7V19H7z" fill="#c8443a"/><path d="M7 19h7v2H7z" fill="#f0c65c"/><path d="M7 21h7v2.500H7z" fill="#3f7fc4"/><path d="M18 17h4v8h-4z" fill="#5f4129"/>',
  },
  pit: {
    group: 'work', loud: true, name: '광산', called: '광산을', effect: '산이 숨겨둔 보물을 캐요. 산맥마다 다르고, 다 캐면 다음 산을 찾아가요', needs: { wood: 36, stone: 30 }, months: 4, takes: '넉 달', seconds: 5.2, first: 'pick', foot: true, yields: { plus: 0.35, keep: 30 },
    icon: '<path d="M1 25 9 7l6 5 4-6 8 19z" fill="#8d857b"/><path d="M9 7 1 25h8l2-12zM19 6l-4 6 3 13h9z" fill="#a39b90"/><path d="M8 25v-8c0-4 12-4 12 0v8z" fill="#17151a"/><path d="M7 25V15h2.500v10zM18.500 25V15H21v10zM6 13h16v2.500H6z" fill="#a9763f"/><path d="M12 25l1-6M16 25l-1-6" stroke="#8d9cb0" stroke-width="1.500"/><circle cx="17" cy="17.500" r="1.300" fill="#ffd98a"/>',
  },
  dynamo: {
    group: 'work', loud: true, name: '발전소', called: '발전소를', effect: '석탄을 때면 가까운 일터가 번쩍 힘을 내요', needs: { copper: 30, brick: 50, cement: 20 }, months: 7, takes: '일곱 달', seconds: 6.4, base: { kind: 'forge', tier: 2 }, power: true, burns: { item: 'coal', month: 2, boost: 2 },
    icon: '<path d="M6 3h4v13H6zM13 3h4v13h-4z" fill="#a2503c"/><path d="M5.500 4h5v1.500h-5zM12.500 4h5v1.500h-5z" fill="#d3bf98"/><path d="M3 13h18v12H3z" fill="#a8503c"/><path d="M5.500 17h3.500v4H5.500zM10.500 17H14v4h-3.500zM15.500 17H19v4h-3.500z" fill="#ffd98a"/><path d="M25 8v17M22.500 11h5M22.500 14h5" stroke="#6b4c34" stroke-width="1.500"/><path d="m24 1-4 6h3l-1 5 5-7h-3z" fill="#ffd45e"/>',
  },
  depot: {
    group: 'work', name: '창고', called: '창고를', effect: '가까운 일터의 재료가 알아서 찾아와요', needs: { wood: 24, stone: 14 }, months: 4, takes: '넉 달', seconds: 5, keeps: 10,
    icon: '<path d="M4 12 14 3l10 9v11H4z" fill="#b98449"/><path d="M7 12v11M10.500 9v14M17.500 9v14M21 12v11" stroke="#8a5c34"/><path d="M1 13.500 14 1l13 12.500-2 1.500L14 4.500 3 15z" fill="#8c4a36"/><path d="M8.500 13h11v10h-11z" fill="#c99a62"/><path d="M14 13v10M9 13.500l4.500 9M19 13.500l-4.500 9" stroke="#6b4c34" stroke-width="1.200"/><path d="M5 23h3v3H5zM20 23h3v3h-3z" fill="#a5a6a5"/>',
  },
  well: {
    group: 'work', name: '우물', called: '우물을', effect: '물이 저절로 고여요. 이웃들의 수다도 고여요', needs: { stone: 12, wood: 4 }, months: 2, takes: '두 달', seconds: 4, yields: { item: 'water', month: 3, keep: 30, alone: true },
    icon: '<path d="M4 11v13M24 11v13" stroke="#8a5c34" stroke-width="2"/><path d="M1 11 14 2l13 9z" fill="#b5694a"/><path d="M14 11v5" stroke="#e6d3a4" stroke-width="1.500"/><path d="M11.500 15h5l-.8 4h-3.400z" fill="#8a5c34"/><path d="M5 19h18v7H5z" fill="#a5a6a5"/><path d="M5 22.500h18M10 19v3.500M18 19v3.500M14 22.500V26" stroke="#7d7e7d"/><path d="M7 18h14v2H7z" fill="#4fb4d8"/>',
  },
  cement: {
    group: 'work', loud: true, name: '시멘트 공장', called: '시멘트 공장을', effect: '돌과 물을 섞어 더 단단한 것을 만들어요', needs: { stone: 60, wood: 40, iron: 4 }, months: 5, takes: '다섯 달', seconds: 5.6, base: { kind: 'forge', tier: 1 }, burns: { item: 'coal', month: 1, boost: 1.5 }, yields: { item: 'cement', month: 5, keep: 40, most: 120, uses: { stone: 2, water: 1 } },
    icon: '<path d="M3 25V14l6-4 6 4v11z" fill="#c9c3b4"/><path d="m2 14 7-5 7 5" fill="none" stroke="#7f8a92" stroke-width="2.500"/><path d="M15 25c0-8 2-11 3-19h5c1 8 3 11 3 19z" fill="#a3573f"/><path d="M17.500 11h6M16.500 17h8" stroke="#4a5360" stroke-width="1.500"/><path d="M19 20h3v5h-3z" fill="#ff8a2e"/><path d="M7 18h4v7H7z" fill="#8a5c34"/>',
  },
  // 재료(uses)는 가까운 창고에서 leave개를 남기고 꺼내 쓴다. most: 그 창고들에 이만큼 모이면 쉰다.
  smelter: {
    group: 'work', loud: true, name: '제련소', called: '제련소를', effect: '용광로에 철광석과 석탄을 넣으면 강철이 되어 나와요. 큰 기계는 모두 강철로 만들어요', needs: { stone: 80, brick: 40, iron: 6 }, months: 6, takes: '여섯 달', seconds: 6, base: { kind: 'forge', tier: 2 }, yields: { item: 'steel', month: 2, keep: 30, most: 40, leave: 20, uses: { iron: 2, coal: 1 } },
    icon: '<path d="M10 25 12.500 9h9L24 25z" fill="#a3573f"/><path d="M11.800 5h10.400v4H11.800z" fill="#8c4433"/><path d="M12.200 12.500h9.600M11.300 18h11.400" stroke="#4a5360" stroke-width="1.700"/><path d="M14 5c-1-2 1-2.500.500-4.500C17 1.500 17.500 3 17.200 4c1-.600 1.200-1.500 1-2.500C20 3 20 4 19.500 5z" fill="#ff8a2e"/><path d="M14 25v-3.500a3 3 0 0 1 6 0V25z" fill="#ffd968"/><path d="M1 25v-9l4-3.500L9 16v9z" fill="#e2d3b4"/><path d="m0 16.500 5-4.500 5 4.500-1 1-4-3.500-4 3.500z" fill="#5d6876"/><path d="M3.500 19h3v6h-3z" fill="#5f4129"/><path d="M1 25h26v2H1z" fill="#8d8577"/>',
  },
  ironmine: {
    group: 'work', loud: true, name: '철광산', called: '철광산을', effect: '철산 곁에 지어요. 곡괭이질은 바닥이 보일 때까지 이웃에게 맡겨요', needs: { wood: 50, stone: 40 }, months: 5, takes: '다섯 달', seconds: 5.6, first: 'ironpick', field: 'iron', yields: { item: 'iron', month: 0.7, keep: 30 },
    icon: '<path d="M1 25h26l-3-5h-4l-2-5h-4l-2-5H8l-2 5H4z" fill="#a65f42"/><path d="M8 10h4l2 5h-8zM18 15h-12l-2 5h16z" fill="#7a3f2e" opacity=".55"/><path d="m18 5 3-2 4 2v4l-4 2-3-2z" fill="#8d9cb0"/><path d="m21 3 4 2-3 2-4-2z" fill="#c9d0d8"/>',
  },
  derrick: {
    group: 'work', loud: true, name: '석유 시추탑', called: '석유 시추탑을', effect: '땅속 깊이 빨대를 꽂아요. 유전에만 짓고, 다 마시면 옮겨 가요', needs: { wood: 40, iron: 12, cement: 20 }, months: 6, takes: '여섯 달', seconds: 6.2, base: { kind: 'forge', tier: 2 }, field: 'oil', yields: { item: 'oil', month: 1.2, keep: 40, self: 1 },
    icon: '<path d="M7 25 12.500 5h3L21 25" fill="none" stroke="#a9763f" stroke-width="2"/><path d="m9 18 10-4M10.500 12l6-3M19.500 20 9 15M18 14l-6-4M8 21h12" stroke="#6b4c34" stroke-width="1.300"/><path d="M11 3h6v3h-6z" fill="#4a5360"/><path d="M14 7v18" stroke="#6f7b8a" stroke-width="1.500"/><path d="M3 25h22" stroke="#8a5c34" stroke-width="2.500"/><path d="M24 14c1.500 2 2.500 3 2.500 4.500a2.500 2.500 0 0 1-5 0c0-1.500 1-2.500 2.500-4.500z" fill="#26242a"/>',
  },
  ranch: {
    group: 'work', name: '목장', called: '목장을', effect: '음매! 동물을 데려오면 가죽이 저절로 모여요', needs: { wood: 36, stone: 14 }, months: 4, takes: '넉 달', seconds: 5.2, first: 'rope', pens: 6, burns: { item: 'salt', month: 1, boost: 1.5 }, yields: { item: 'hide', keep: 20, herd: true }, treat: { items: ['rice', 'wheat', 'corn', 'potato'], month: 2, boost: 1.5, on: '여물통이 그득해서 다들 포동포동해요', off: '창고에 벼나 밀, 옥수수가 있으면 여물로 준대요' },
    icon: '<path d="M8 10 15 4l7 6v7H8z" fill="#a9743f"/><path d="M6 11 15 3l9 8-1.500 1.500L15 6 7.500 12.500z" fill="#9c4432"/><path d="M12.500 11h5v6h-5z" fill="#3a2a20"/><path d="M1 19h26M1 23h26" stroke="#d3a869" stroke-width="2"/><path d="M3 15v11M10 15v11M18 15v11M25 15v11" stroke="#8a5c34" stroke-width="2"/>',
  },
  stable: {
    group: 'work', name: '마구간', called: '마구간을', effect: '말이 짐을 지고 다른 마구간까지 걸어가요. 당근은 넉넉히 주세요', needs: { wood: 30, stone: 18 }, months: 4, takes: '넉 달', seconds: 5, first: 'rope', stalls: 3,
    icon: '<path d="M3 12h22v14H3z" fill="#b98449"/><path d="M1 13 6 5h16l5 8z" fill="#c2a05a"/><path d="M5 14h8v12H5zM15 14h8v12h-8z" fill="#3a2a20"/><path d="M5 21h8v5H5zM15 21h8v5h-8z" fill="#a9743f"/><path d="M8 21c0-4 0-5 2-6l3 3-1 1.500-1.500-.5V21zM18 21c0-4 0-5 2-6l3 3-1 1.500-1.500-.5V21z" fill="#c98548"/>',
  },
  helipad: {
    group: 'work', name: '헬기장', called: '헬기장을', effect: '커다란 H가 하늘에서도 보여요. 헬리콥터는 여기서 조립해요', needs: { stone: 30, brick: 30, cement: 20 }, months: 4, takes: '넉 달', seconds: 5, base: { kind: 'forge', tier: 2 }, pad: true,
    icon: '<ellipse cx="14" cy="18" rx="13" ry="7.500" fill="#c9c5ba"/><ellipse cx="14" cy="17" rx="12" ry="6.500" fill="#59616c"/><ellipse cx="14" cy="17" rx="8.500" ry="4.500" fill="none" stroke="#f0c65c" stroke-width="1.200"/><path d="M11.500 14.500v5M16.500 14.500v5M11.500 17h5" stroke="#fff" stroke-width="1.600"/><path d="M4 14V3" stroke="#f3ead2" stroke-width="1.500"/><path d="m4 3 8 1.500v2L4 8z" fill="#d8443a"/><path d="m6.700 3.500 2.600.500v3l-2.600.500z" fill="#fff"/>',
  },
  // 맡은 마을의 모닥불. 만들 수는 없고 마을을 맡으면 생긴다(rebuild.js).
  hearth: {
    group: 'work', given: true, name: '모닥불', called: '모닥불을', effect: '온 마을이 여기로 모여요. 동네가 커지고 예뻐질수록 특산물도 더 쌓여요', needs: {}, months: 0, takes: '', seconds: 0, yields: { gift: 1, keep: 30, alone: true, piped: true },
    icon: '<path d="M14 2c2 5 7 7 7 13a7 7 0 0 1-14 0c0-4 3-5 3-8 2 1 3 2 3 4 1-2 2-5 1-9z" fill="#ff8a2e"/><path d="M14 11c1 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7z" fill="#ffd98a"/><path d="m4 21 20 4M24 21 4 25" stroke="#8a5c34" stroke-width="2.600" stroke-linecap="round"/>',
  },
  cabin: {
    group: 'home', name: '나무집', called: '나무집을', effect: '한국에선 초가집, 우즈베키스탄에선 유르트. 어디서나 우리 집이에요', needs: { wood: 12 }, months: 3, takes: '석 달', seconds: 4.4,
    icon: '<path d="M5 13h18v11H5z" fill="#b98449"/><path d="M5 17h18M5 20.500h18" stroke="#8a5c34"/><path d="M2 14 14 4l12 10z" fill="#7f5a3a"/><path d="M12 17h5v7h-5z" fill="#5f4129"/>',
  },
  stone: {
    group: 'home', name: '돌집', called: '돌집을', effect: '제주 돌집부터 트룰로까지. 늑대가 불어도 끄떡없어요', needs: { stone: 12, wood: 4 }, months: 4, takes: '넉 달', seconds: 4.8,
    icon: '<path d="M5 13h18v11H5z" fill="#b5b4af"/><path d="M5 17h18M5 20.500h18M10 13v4M18 17v3.500M9 20.500V24" stroke="#8d8f8f"/><path d="M2 14 14 4l12 10z" fill="#56708a"/><path d="M12 17h5v7h-5z" fill="#5f4129"/>',
  },
  hanok: {
    group: 'home', name: '한옥', called: '한옥을', effect: '처마 끝이 살짝 들린 기와집', needs: { wood: 20, tile: 6, money: 60 }, months: 6, takes: '여섯 달', seconds: 5.6, plan: '대한민국',
    icon: '<path d="M5 15h18v8H5z" fill="#f1eadb"/><path d="M5 15v8M11 15v8M17 15v8M23 15v8" stroke="#7c4a2c" stroke-width="1.500"/><path d="M1 12c3 0 5-2 7-6h12c2 4 4 6 7 6l-2 4H3z" fill="#4a5360"/><path d="M3 23h22v2H3z" fill="#b9b3a5"/>',
  },
  minka: {
    group: 'home', name: '일본 전통집', called: '일본 전통집을', effect: '이엉을 두껍게 얹은 가파른 지붕', needs: { wood: 20, tatami: 6, money: 60 }, months: 6, takes: '여섯 달', seconds: 5.6, plan: '일본',
    icon: '<path d="M5 17h18v7H5z" fill="#efe8d8"/><path d="M5 17v7M11 17v7M17 17v7M23 17v7" stroke="#3f3129" stroke-width="1.500"/><path d="M2 18 14 2l12 16z" fill="#a58a5c"/><path d="M11 6h6l-3-4z" fill="#6b5538"/>',
  },
  pavilion: {
    group: 'home', name: '중국 전통집', called: '중국 전통집을', effect: '붉은 기둥에 이층 지붕', needs: { wood: 20, silk: 6, money: 60 }, months: 6, takes: '여섯 달', seconds: 5.6, plan: '중국',
    icon: '<path d="M6 17h16v7H6z" fill="#c2543c"/><path d="M1 15c4 0 5-2 6-4h14c1 2 2 4 6 4l-2 3H3z" fill="#c98f33"/><path d="M9 8h10v3H9z" fill="#c2543c"/><path d="M5 7c3 0 4-2 5-4h8c1 2 2 4 5 4l-1 2H6z" fill="#dda640"/><path d="M12 19h4v5h-4z" fill="#6e2219"/>',
  },
  madrasa: {
    group: 'home', name: '우즈베크 전통집', called: '우즈베크 전통집을', effect: '하늘색 타일과 둥근 지붕', needs: { stone: 24, carpet: 6, money: 150 }, months: 7, takes: '일곱 달', seconds: 5.8, plan: '우즈베키스탄',
    icon: '<path d="M3 14h22v11H3z" fill="#dcb97f"/><path d="M8 13c-2-5 3-7 6-11 3 4 8 6 6 11z" fill="#2f9fae"/><path d="M3 13h22v2H3z" fill="#24608f"/><path d="M9 25v-6c0-3 3-4 5-5 2 1 5 2 5 5v6z" fill="#ecd3a0"/><path d="M11 25v-5c0-2 2-3 3-3.500 1 .5 3 1.500 3 3.500v5z" fill="#6b4c34"/>',
  },
  haveli: {
    group: 'home', name: '인도 전통집', called: '인도 전통집을', effect: '정자를 얹은 흰 대리석 이층집', needs: { stone: 20, marble: 8, money: 150 }, months: 7, takes: '일곱 달', seconds: 5.8, plan: '인도',
    icon: '<path d="M3 16h22v9H3z" fill="#f3eee4"/><path d="M6 10h16v5H6z" fill="#e2d8c6"/><path d="M2 15h24v1.500H2zM5 9h18v1.500H5z" fill="#c97b5c"/><path d="M10 8c0-3 3-3 4-6 1 3 4 3 4 6z" fill="#ffffff"/><path d="M6 25v-4a2 2 0 0 1 4 0v4zM12 25v-5a2 2 0 0 1 4 0v5zM18 25v-4a2 2 0 0 1 4 0v4z" fill="#8a4a38"/>',
  },
  nile: {
    group: 'home', name: '이집트 전통집', called: '이집트 전통집을', effect: '파피루스 기둥과 지붕 위 그늘막', needs: { stone: 24, papyrus: 6, money: 150 }, months: 7, takes: '일곱 달', seconds: 5.8, plan: '이집트',
    icon: '<path d="m4 25 2-14h16l2 14z" fill="#cf9f66"/><path d="M5 9h18v2H5z" fill="#2f8f8a"/><path d="M8 4h12v2H8z" fill="#c9b974"/><path d="M9 6v3M19 6v3" stroke="#8a5c34" stroke-width="1.500"/><path d="M11.500 17h5v8h-5z" fill="#6b4c34"/><path d="M8 25v-8M20 25v-8" stroke="#6f9a58" stroke-width="2"/>',
  },
  maison: {
    group: 'home', name: '프랑스 전통집', called: '프랑스 전통집을', effect: '색유리 창에 가파른 지붕', needs: { wood: 24, glass: 6, money: 150 }, months: 7, takes: '일곱 달', seconds: 5.8, plan: '프랑스',
    icon: '<path d="M5 14h18v11H5z" fill="#f2e6cf"/><path d="m2 15 6-12h12l6 12z" fill="#5a6480"/><path d="M5 15v10M23 15v10M5 19h18M5 25l5-6M23 25l-5-6" stroke="#6a4630" stroke-width="1.500"/><path d="M11 19h3v6h-3z" fill="#3f7fc4"/><path d="M14 19h3v6h-3z" fill="#d8443a"/>',
  },
  andes: {
    group: 'home', name: '페루 전통집', called: '페루 전통집을', effect: '맞물린 돌벽과 알록달록한 천', needs: { stone: 28, alpaca: 6, money: 150 }, months: 7, takes: '일곱 달', seconds: 5.8, plan: '페루',
    icon: '<path d="M5 15h18v10H5z" fill="#a29a8c"/><path d="M5 18.500h18M5 22h18M10 15v3.500M17 18.500V22M9 22v3" stroke="#7d7568"/><path d="M2 16 14 4l12 12z" fill="#c2a05a"/><path d="M12 25l.6-7h3l.6 7z" fill="#4d3524"/><path d="M18 18h4v5h-4z" fill="#c8323c"/><path d="M18 20h4" stroke="#e8a02e" stroke-width="1.500"/>',
  },
  terem: {
    group: 'home', name: '러시아 전통집', called: '러시아 전통집을', effect: '레이스처럼 깎은 창틀과 푸른 도자기 타일', needs: { wood: 28, gzhel: 6, money: 150 }, months: 7, takes: '일곱 달', seconds: 5.8, plan: '러시아',
    icon: '<path d="M3 15h22v10H3z" fill="#b8713f"/><path d="M3 18h22M3 21.500h22" stroke="#96582f"/><path d="M2 15.500 8 9h12l6 6.500z" fill="#2f7263"/><path d="M4 15c-2-4 2-5 5-9 3 4 7 5 5 9z" fill="#2f7263"/><path d="M6 15c-1-3 1.500-4 3-6.500 1.500 2.500 4 3.500 3 6.500z" fill="#f6efe0"/><path d="M18 11V8h5v3z" fill="#f6efe0"/><path d="m17 8.500 3.500-7 3.500 7z" fill="#2f7263"/><path d="M6 17h5v5H6zM17 17h5v5h-5z" fill="#f6efe0"/><path d="M7.200 18.200h2.600v2.600H7.200zM18.200 18.200h2.600v2.600h-2.600z" fill="#ffd98a"/><path d="M12.500 18h3.500v7h-3.500z" fill="#3a66b4"/><path d="M3 23h22v2H3z" fill="#3a66b4"/><path d="M4 24h2M8 24h2M17 24h2M21 24h2" stroke="#f7fafd" stroke-width="1.500"/>',
  },
  victorian: {
    group: 'home', name: '미국 전통집', called: '미국 전통집을', effect: '뾰족탑에 넓은 현관, 그리고 흔들의자', needs: { wood: 26, rocker: 4, money: 150 }, months: 7, takes: '일곱 달', seconds: 5.8, plan: '미국',
    icon: '<path d="M4 13h15v12H4z" fill="#8fbccb"/><path d="M4 16h15M4 19h15M4 22h15" stroke="#7aa7b8"/><path d="m2 13.500 9.500-9 9.500 9z" fill="#5d6275"/><path d="m6 12.500 5.500-5.500 5.500 5.500z" fill="#f0c9b0"/><path d="M18 9h7v16h-7z" fill="#a5cbd8"/><path d="m17 9.500 4.500-8 4.500 8z" fill="#5d6275"/><path d="M19.500 11.500h4v4h-4zM19.500 18h4v4h-4zM10 9.500h3v3h-3z" fill="#ffd98a"/><path d="M2 17.500h15.500v2H2z" fill="#f7f4ec"/><path d="M3 19v6M8 19v6M13 19v6M17 19v6" stroke="#f7f4ec" stroke-width="1.500"/><path d="M9 20h3v5H9z" fill="#c8504a"/><path d="M1 25h25v1.500H1z" fill="#b9793f"/>',
  },
  dugout: {
    group: 'home', name: '호주 전통집', called: '호주 전통집을', effect: '바위를 파고 들어간 땅속집. 벽에서 오팔이 반짝여요', needs: { stone: 28, opal: 5, money: 150 }, months: 7, takes: '일곱 달', seconds: 5.8, plan: '호주',
    icon: '<path d="M1 25c0-9 5-16 13-16s13 7 13 16z" fill="#c98a5a"/><path d="M3 18c6-2 16-2 22 0l1 3.500c-7-2-17-2-24 0z" fill="#e2b384"/><path d="M8 10V4h2v5.500zM18 10V5h2v6z" fill="#e8ecef"/><path d="M7 4h4v1.500H7zM17 5h4v1.500h-4z" fill="#b9c2c8"/><path d="M11 25v-6a3 3 0 0 1 6 0v6z" fill="#2f6f6a"/><path d="M5 20h4v3.500H5zM19 20h4v3.500h-4z" fill="#ffd98a"/><path d="m8 15 2 1M17.500 14l2 1" stroke="#7fe0d0" stroke-width="1.800" stroke-linecap="round"/><path d="m11.500 14.500 1.500.800M21 15.500l1.300.800" stroke="#f6a8c4" stroke-width="1.800" stroke-linecap="round"/><path d="M8.500 17.500h11l1 1.500h-13z" fill="#a9b4ba"/>',
  },
  kitchen: {
    group: 'work', tab: 'place', cooks: true, name: '부엌', called: '부엌을', effect: '맛있는 냄새가 여기서 시작돼요. 요리는 부엌에 가서 해요', needs: { wood: 16, stone: 20 }, months: 2, takes: '두 달', seconds: 4,
    icon: '<path d="M4 13h20v12H4z" fill="#b8683c"/><path d="M3 11h22v3H3z" fill="#e2b98a"/><path d="M8 25v-3a4 4 0 0 1 8 0v3z" fill="#2a2422"/><path d="M12 25c-2 0-2.500-1.800-1.300-3.200.700-.800 1-1.300 1-2.300 1.600 1 3 5.500.300 5.500z" fill="#ff9a2e"/><path d="M7 7h11v2.500a3.500 2.500 0 0 1-3.500 2h-4A3.500 2.500 0 0 1 7 9.500z" fill="#33363b"/><path d="M6.500 5.500h12V7h-12z" fill="#55595f"/><path d="M11.500 4h2v1.500h-2z" fill="#55595f"/><path d="M21 9c-1-2 1-3 0-5" fill="none" stroke="#c3ccd6" stroke-width="1.700" stroke-linecap="round"/>',
  },
  tea: {
    group: 'place', name: '찻집', called: '찻집을', effect: '일 끝나고 한 잔. 수다가 제일 맛있는 안주예요', needs: { wood: 44, stone: 24, water: 10 }, months: 3, takes: '석 달', seconds: 4.6, treat: { items: ['tealeaf', 'coffee'], month: 1, on: '갓 우린 향기가 골목 끝까지 가요', off: '창고에 찻잎이나 커피콩이 있으면 손님이 곱절로 온대요' },
    icon: '<path d="M5 11h15v7a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6z" fill="#f3efe4"/><path d="M20 13h2a3 3 0 0 1 0 7h-2.500" fill="none" stroke="#f3efe4" stroke-width="2.200"/><path d="M6.500 11h12v2h-12z" fill="#a5683c"/><path d="M9 8c-1-2 1-3 0-5M13 8c-1-2 1-3 0-5M17 8c-1-2 1-3 0-5" fill="none" stroke="#b9c4cc" stroke-width="1.500" stroke-linecap="round"/><path d="M3 25h19" stroke="#8a5c34" stroke-width="2" stroke-linecap="round"/>',
  },
  market: {
    group: 'place', name: '장터', called: '장터를', effect: '에누리 없는 장사가 어딨어요. 덤도 있어요', needs: { wood: 50, stone: 20, cloth: 8 }, months: 3, takes: '석 달', seconds: 4.6, treat: { items: ['mandarin', 'grape', 'date', 'olive', 'corn', 'potato'], month: 1, on: '밭에서 막 온 것들로 좌판이 알록달록해요', off: '창고에 귤이나 포도, 옥수수가 있으면 좌판이 그득할 텐데요' },
    icon: '<path d="M3 11 6 4h16l3 7z" fill="#c8443a"/><path d="M9 4 7.500 11h4.300L12 4zM16 4l.200 7h4.300L19 4z" fill="#f7f4ec"/><path d="M4 11v14M24 11v14" stroke="#8a5c34" stroke-width="2"/><path d="M4 17h20v8H4z" fill="#b9824a"/><circle cx="9" cy="16" r="2.200" fill="#e8862e"/><circle cx="13" cy="15.500" r="2.200" fill="#e2453b"/><circle cx="17" cy="16" r="2.200" fill="#6fae5a"/><circle cx="20.500" cy="16.200" r="1.700" fill="#f0c65c"/>',
  },
  bath: {
    group: 'place', name: '목욕탕', called: '목욕탕을', effect: '어깨까지 푹. 묵은 피로가 때처럼 밀려나요', needs: { stone: 60, water: 30, wood: 20 }, months: 4, takes: '넉 달', seconds: 5, treat: { items: ['lavender', 'mandarin'], month: 1, on: '탕에 띄운 향기에 다들 나올 생각을 안 해요', off: '창고에 라벤더나 귤이 있으면 탕에 띄운대요' },
    icon: '<path d="M3 15h22c0 6-3 10-11 10S3 21 3 15z" fill="#a9784a"/><path d="M3 15h22v2.500H3z" fill="#7a4d2b"/><ellipse cx="14" cy="15" rx="10" ry="2.200" fill="#6fc3de"/><path d="M8 11c-2-3 2-4 0-8M14 11c-2-3 2-4 0-8M20 11c-2-3 2-4 0-8" fill="none" stroke="#c3ccd6" stroke-width="2" stroke-linecap="round"/>',
  },
  play: {
    group: 'place', name: '놀이마당', called: '놀이마당을', effect: '지고도 웃는 사람이 진짜 고수예요', needs: { wood: 36, stone: 30, cloth: 6 }, months: 3, takes: '석 달', seconds: 4.6, treat: { items: ['tulip', 'sunflower'], month: 1, on: '이긴 사람 목에 꽃목걸이가 걸려 있어요', off: '창고에 튤립이나 해바라기가 있으면 꽃목걸이를 만든대요' },
    icon: '<ellipse cx="14" cy="21" rx="12" ry="5" fill="#e2c48c"/><ellipse cx="14" cy="21" rx="8" ry="3" fill="#cfae78"/><path d="M6 20V3" stroke="#8a5c34" stroke-width="1.800"/><path d="m7 3 9 3-9 4z" fill="#c8443a"/><circle cx="17" cy="17" r="4" fill="#f7f4ec"/><path d="m17 14.500 2 1.500-.800 2.300h-2.400l-.800-2.300z" fill="#33302f"/>',
  },
  flowers: {
    group: 'decor', name: '꽃밭', called: '꽃밭을', effect: '이웃이 지나가다 자꾸 멈춰 서요', needs: { seed: 2, water: 2 }, months: 0.3, takes: '열흘', seconds: 2,
    icon: '<ellipse cx="14" cy="21" rx="11" ry="4" fill="#7a5a3c"/><path d="M8 20v-7M14 21v-10M20 20v-7" stroke="#4f9450" stroke-width="1.500"/><circle cx="8" cy="11" r="3" fill="#f2718c"/><circle cx="14" cy="8" r="3" fill="#ffd24d"/><circle cx="20" cy="11" r="3" fill="#b58be0"/>',
  },
  road: {
    group: 'decor', tab: 'road', name: '도보길', called: '도보길을', effect: '돌을 깐 오솔길. 발걸음이 절로 빨라져요', needs: { stone: 1 }, months: 0, takes: '네 걸음마다', seconds: 0, lay: 'path', span: 4,
    icon: '<path d="M10 26C8 19 19 17 16 10 15 7 13 5 12 2h5c2 3 5 5 5 9 0 7-6 8-5 15z" fill="#b5a98f"/><path d="m11.500 22 5-1M12.500 18.500l5 1M16 14l4.500 1M16.500 10l4.500-1M14.500 6l4-1" stroke="#8f8165" stroke-width="1.300"/>',
  },
  street: {
    group: 'decor', tab: 'road', name: '차도', called: '차도를', effect: '두 차로짜리 넓은 길. 짐차와 자동차가 씽씽 달려요', needs: { stone: 1 }, months: 0, takes: '두 걸음마다', seconds: 0, lay: 'street', span: 2,
    icon: '<path d="M9 2h10l7 24H2z" fill="#5d5f66"/><path d="M9 2 2 26M19 2l7 24" stroke="#c3bcab" stroke-width="1.800"/><path d="M14 3v4M14 10v5M14 19v6" stroke="#eebf4d" stroke-width="2"/>',
  },
  avenue: {
    group: 'decor', tab: 'road', name: '4차선 차도', called: '4차선 차도를', effect: '추월은 안쪽 차로로! 짐차가 막힘없이 달려요', needs: { stone: 2 }, months: 0, takes: '두 걸음마다', seconds: 0, lay: 'avenue', span: 2, base: { kind: 'forge', tier: 1 },
    icon: '<path d="M7 2h14l6 24H1z" fill="#5d5f66"/><path d="M7 2 1 26M21 2l6 24" stroke="#c3bcab" stroke-width="1.800"/><path d="M13.300 2 13 26M14.700 2l.300 24" stroke="#eebf4d" stroke-width="1"/><path d="m10 3-.700 4M9 10l-.900 5M7.500 19l-1 5M18 3l.700 4M19 10l.900 5M20.500 19l1 5" stroke="#f1ede2" stroke-width="1.300"/>',
  },
  boulevard: {
    group: 'decor', tab: 'road', name: '8차선 대로', called: '8차선 대로를', effect: '가운데엔 나무 울타리, 양옆엔 네 차로씩. 도시는 길부터예요', needs: { stone: 3, cement: 1 }, months: 0, takes: '두 걸음마다', seconds: 0, lay: 'boulevard', span: 2, base: { kind: 'forge', tier: 2 },
    icon: '<path d="M5 2h18l5 24H0z" fill="#5d5f66"/><path d="M5 2 0 26M23 2l5 24" stroke="#c3bcab" stroke-width="1.600"/><path d="M13 2h2l1 24h-4z" fill="#4f8a41"/><path d="m10.500 3-.800 5M9.200 11l-.900 6M7.900 20l-.700 5M8 3l-1 5M6.200 11l-1.200 6M4.500 20l-.900 5M17.500 3l.800 5M18.800 11l.900 6M20.100 20l.700 5M20 3l1 5M21.800 11l1.200 6M23.500 20l.900 5" stroke="#f1ede2" stroke-width="1"/>',
  },
  rail: {
    group: 'decor', tab: 'road', name: '기찻길', called: '기찻길을', effect: '역에서 역까지 이어요. 칙칙폭폭은 덤이에요', needs: { wood: 1, stone: 1 }, months: 0, takes: '네 걸음마다', seconds: 0, lay: 'rail', span: 4,
    icon: '<path d="M10 2h8l7 24H3z" fill="#98907f"/><path d="M8.500 5h11M7 10h14M5.500 15.500h17M4 21.500h20" stroke="#6b4a30" stroke-width="2.600"/><path d="M11.500 2 7.500 26M16.500 2l4 24" stroke="#e3e8ec" stroke-width="1.700"/>',
  },
  carworks: {
    group: 'work', loud: true, name: '자동차 공장', called: '자동차 공장을', effect: '바퀴 달린 것은 모두 여기서 굴러 나와요', needs: { stone: 60, brick: 40, steel: 8 }, months: 5, takes: '다섯 달', seconds: 5.6, base: { kind: 'forge', tier: 2 },
    icon: '<path d="M2 12C5 4 23 4 26 12z" fill="#4a5f6e"/><path d="M4 12C7 6.500 21 6.500 24 12z" fill="#5f7a8c"/><path d="M2 12h24v13H2z" fill="#e6dcc4"/><path d="M5 14.500h18V25H5z" fill="#33363c"/><path d="M5 14.500h18v1.800H5z" fill="#ffd98a"/><path d="M8 20.500c0-2 1-2.600 3-2.600h5c2.500 0 4 .7 4 2.600v2H8z" fill="#7fc4b2"/><path d="M11 18l1-1.800h3.500l1.500 1.800z" fill="#d8f2fa"/><circle cx="11" cy="23" r="1.700" fill="#17181a"/><circle cx="17.500" cy="23" r="1.700" fill="#17181a"/><circle cx="14" cy="8.700" r="2.400" fill="#e0a83a"/><circle cx="14" cy="8.700" r="1" fill="#4a5f6e"/>',
  },
  garage: {
    group: 'work', loud: true, tab: 'road', name: '차고', called: '차고를', effect: '차고끼리 차도로 이으면 이쪽 창고의 물건을 저쪽 창고로 보내요. 빵빵!', needs: { wood: 36, stone: 36, iron: 4 }, months: 4, takes: '넉 달', seconds: 5, base: { kind: 'forge', tier: 1 }, trucks: 1, burns: { item: 'oil', month: 1, boost: 2 },
    icon: '<path d="M1 11 14 3l13 8v3H1z" fill="#5d6876"/><path d="M3 13h22v12H3z" fill="#efe4c9"/><path d="M6 15h16v10H6z" fill="#3a3633"/><path d="M8 18h7v5H8z" fill="#a06c3a"/><path d="M15 16.500h3.500l2 3V23H15z" fill="#3f7fc0"/><path d="M16.500 17.500h1.500l1.200 2h-2.700z" fill="#cfe6f2"/><circle cx="10.500" cy="23.500" r="1.800" fill="#24252a"/><circle cx="18" cy="23.500" r="1.800" fill="#24252a"/>',
  },
  station: {
    group: 'work', loud: true, tab: 'road', name: '기차역', called: '기차역을', effect: '역과 역을 기찻길로 이으면 칙칙폭폭 짐이 오가요', needs: { stone: 40, wood: 30, brick: 30 }, months: 5, takes: '다섯 달', seconds: 5.6, base: { kind: 'forge', tier: 2 }, rail: true,
    icon: '<path d="M2 11 14 3l12 8v2H2z" fill="#4d5a66"/><path d="M4 12h20v9H4z" fill="#ab513b"/><path d="M12 15h4v6h-4zM6 14.500h4v3.500H6zM18 14.500h4v3.500h-4z" fill="#ffd98a"/><circle cx="14" cy="9" r="2.300" fill="#fffaf0"/><path d="M14 9V7.600M14 9h1.200" stroke="#33302e" stroke-width=".800"/><path d="M1 21h26v2H1z" fill="#bdb5a6"/><path d="M1 26h26" stroke="#8f969c" stroke-width="1.500"/><path d="M4 24v3M9 24v3M14 24v3M19 24v3M24 24v3" stroke="#6b4a30" stroke-width="1.600"/>',
  },
  harbor: {
    group: 'work', loud: true, tab: 'road', name: '항구', called: '항구를', effect: '바다가 이어진 항구라면 어디든 배가 떠나요. 나도 타고, 짐도 싣고, 차도 실어요. 뿌우!', needs: { wood: 60, stone: 60 }, months: 5, takes: '다섯 달', seconds: 5.6, shore: true, keeps: 8, ships: 1,
    icon: '<path d="M0 20h28v8H0z" fill="#4fa8cf"/><path d="M0 22c3.500-2 5.500 2 9 0s5.500 2 9 0 5.500 2 10 0" fill="none" stroke="#d9f3fb" stroke-width="1.300"/><path d="M20 5h5l1 14h-7z" fill="#f4f1ea"/><path d="M19.700 9h5.700l.300 3.500h-6.300zM19.300 15.500h6.600L26 19h-7z" fill="#c8443a"/><path d="M20 2.500h5V5h-5z" fill="#ffd98a"/><path d="m19.500 2.500 3-2 3 2z" fill="#4a5360"/><path d="M1 17h15l-2 5H4z" fill="#33363d"/><path d="M1 16h15.400l-.600 1.700H1.500z" fill="#efe9dc"/><path d="M3 11.500h6V16H3z" fill="#f4f1ea"/><path d="M4.500 7H7v4.500H4.500z" fill="#e0533c"/><path d="M10.500 12.500h3.500V16h-3.500z" fill="#c79a5b"/><path d="M4 13h1.200v1.400H4zM6.500 13h1.200v1.400H6.500z" fill="#4fa8cf"/>',
  },
  airport: {
    group: 'work', loud: true, tab: 'road', name: '비행장', called: '비행장을', effect: '비행장끼리는 산도 바다도 훌쩍 넘어요. 차까지 꿀꺽 삼키고 날아요. 석유가 있으면 짐도 두 배! 슈웅!', needs: { stone: 60, cement: 40, wood: 40, steel: 8 }, months: 6, takes: '여섯 달', seconds: 6, base: { kind: 'forge', tier: 2 }, keeps: 6, planes: 1, burns: { item: 'oil', month: 1, boost: 2 },
    icon: '<path d="M0 21h28v7H0z" fill="#b79a6b"/><path d="M2 24.500h4M9 24.500h4M16 24.500h4M23 24.500h4" stroke="#f1ede2" stroke-width="1.500"/><path d="M1 13c0-7 11-7 11 0v8H1z" fill="#b98449"/><path d="M0 13C0 4 13 4 13 13h-2c0-5-9-5-9 0z" fill="#8c4a36"/><path d="M3 14h7v7H3z" fill="#6b5a48"/><path d="M12 13 24 6l3 .500-1.500 2L15 15l-4 .500z" fill="#f7f4ec"/><path d="m16 7 4 2-2.500 1.500-3-2.500zM20 11l1.500 5 1.800-1-.300-5.500z" fill="#d8743a"/><path d="M11 12.500 9.500 9l2-.800 2.500 3.300z" fill="#d8743a"/>',
  },
  stop: {
    group: 'work', tab: 'road', name: '버스 정류장', called: '정류장을', effect: '집이 멀어도 괜찮아요. 이웃이 버스를 타고 출근해요', needs: { wood: 24, stone: 24, iron: 2 }, months: 2, takes: '두 달', seconds: 4.2, base: { kind: 'forge', tier: 1 }, bus: true,
    icon: '<path d="M2 25h24v2H2z" fill="#a39c90"/><path d="M3 8h2v17H3zM15 8h2v17h-2z" fill="#6b4c34"/><path d="M1 8 10 3l9 5z" fill="#c2633f"/><path d="M5 12h10v7H5z" fill="#e6d3a4"/><path d="M5 19h10v2H5z" fill="#b98449"/><path d="M22.300 12h1.400v13h-1.400z" fill="#8f969c"/><circle cx="23" cy="10" r="4.500" fill="#3a6fc4"/><path d="M20.500 8h5v3.500h-5z" fill="#fff"/><path d="M21 8.600h1.800V10H21zM23.300 8.600h1.700V10h-1.700z" fill="#3a6fc4"/>',
  },
  tunnel: {
    group: 'decor', tab: 'road', name: '터널', called: '터널을', effect: '산을 돌아가지 말고 뚫고 가요. 캄캄해도 금방이에요', needs: { wood: 30, stone: 30 }, months: 4, takes: '길수록 오래 걸려요', seconds: 6, first: 'ironpick', bore: true,
    icon: '<path d="M1 25 10 5l5 6 3-4 9 18z" fill="#8d857b"/><path d="M10 5 1 25h9l3-12zM18 7l-3 5 4 13h8z" fill="#a39b90"/><path d="M5.500 25V17c0-10 17-10 17 0v8z" fill="#c4beb1"/><path d="M8 25v-7.500c0-7.500 12-7.500 12 0V25z" fill="#17151a"/><path d="M11 25l2-6h2l2 6z" fill="#b5a98f"/><circle cx="6.800" cy="15.500" r="1.200" fill="#ffd98a"/><circle cx="21.200" cy="15.500" r="1.200" fill="#ffd98a"/>',
  },
  level: {
    group: 'decor', tab: 'road', name: '산 깎기', called: '산을', effect: '세 번 깎으면 평평한 땅이 돼요. 산신령께는 비밀이에요', needs: { wood: 10, water: 5 }, months: 4, takes: '넉 달', seconds: 6.5, first: 'ironpick', level: true,
    icon: '<path d="M2 25 6 13h16l4 12z" fill="#a39b90"/><path d="M6 13 2 25h8l2-12z" fill="#8d857b"/><path d="M6 13 13 3l3 3 2-1 4 8z" fill="none" stroke="#8d857b" stroke-width="1.300" stroke-dasharray="2 1.600"/><path d="M15 25c-3 0-4-2-4-4 0-3 3-4 3-7 3 1 5 4 5 7 0 2-1 4-4 4z" fill="#ff8a2e"/><path d="M15 25c-1.500 0-2-1-2-2 0-1.500 1.500-2 1.500-4 1.500 1 2.500 2.500 2.500 4 0 1-.5 2-2 2z" fill="#ffd98a"/>',
  },
  round: {
    group: 'decor', name: '벚나무', called: '벚나무를', effect: '봄이면 꽃비가 내려요', needs: { seed: 1, water: 1 }, months: 0.1, takes: '며칠', seconds: 1.6, size: 0.6,
    icon: '<path d="M12 15h4v10h-4z" fill="#75543a"/><circle cx="14" cy="10" r="7.500" fill="#e8a5b3"/><circle cx="8.500" cy="13" r="4.500" fill="#f2bcc7"/><circle cx="19.500" cy="13" r="4.500" fill="#d98fa0"/>',
  },
  pine: {
    group: 'decor', name: '소나무', called: '소나무를', effect: '한겨울에도 혼자 푸르러요', needs: { seed: 1, water: 1 }, months: 0.1, takes: '며칠', seconds: 1.6, size: 0.6,
    icon: '<path d="M12.500 20h3v5h-3z" fill="#75543a"/><path d="m14 2 6 9H8zM14 7l8 9H6zM14 12l9 9H5z" fill="#3f7d55"/>',
  },
  lamp: {
    group: 'decor', name: '가로등', called: '가로등을', effect: '밤길도 이제 무섭지 않아요', needs: { wood: 4, stone: 4 }, months: 0.3, takes: '열흘', seconds: 1.6, faces: 3,
    icon: '<path d="M10 25h8l-1-3h-6z" fill="#6d7278"/><path d="M14 23V11" stroke="#3a3f45" stroke-width="2.200"/><path d="M10 5h8l-1.500 7h-5z" fill="#ffd98a"/><path d="M9 5h10l-3-3h-4z" fill="#3a3f45"/><path d="M11.500 12h5" stroke="#3a3f45" stroke-width="1.500"/><path d="M5 8h2M21 8h2M6 3l1.500 1M22 3l-1.500 1" stroke="#ffd98a" stroke-width="1.500" stroke-linecap="round"/>',
  },
  seat: {
    group: 'decor', name: '쉼터', called: '쉼터를', effect: '엉덩이 붙일 데가 있어야 동네예요', needs: { wood: 10 }, months: 0.4, takes: '보름', seconds: 2, faces: 3,
    icon: '<path d="M4 14h20v3H4z" fill="#b9824a"/><path d="M4 8h20v3.500H4z" fill="#a9763f"/><path d="M6 8v17M22 8v17" stroke="#6b4c34" stroke-width="2"/><path d="M4 19h20" stroke="#8a5c34" stroke-width="1.500"/>',
  },
  fence: {
    group: 'decor', name: '담장', called: '담장을', effect: '끝과 끝이 척척 붙어요. 내 마당이 생겨요', needs: { stone: 3, wood: 2 }, months: 0.1, takes: '며칠', seconds: 0.9, chain: true,
    icon: '<path d="M2 12h24v12H2z" fill="#a9a498"/><path d="M2 16h24M2 20h24M8 12v4M16 12v4M22 12v4M5 16v4M12 16v4M19 16v4M8 20v4M16 20v4" stroke="#7f7b70" stroke-width="1.200"/><path d="M1 12 4 7h20l3 5z" fill="#4a5360"/><path d="M7 7.500 5.500 12M12 7.500l-.500 4.500M17 7.500l.500 4.500M21.500 7.500 23 12" stroke="#7d8998"/>',
  },
  gate: {
    group: 'decor', name: '마을 문', called: '마을 문을', effect: '여기서부터 우리 동네예요. 길 위에도 세울 수 있어요', needs: { wood: 24, stone: 20 }, months: 1.5, takes: '한 달 반', seconds: 3.4, over: true,
    icon: '<path d="M5 9h3v16H5zM20 9h3v16h-3z" fill="#c8443a"/><path d="M1 5c8 2 18 2 26 0l-1 3.500H2z" fill="#33302f"/><path d="M3 8.500h22V11H3zM6 14h16v2H6z" fill="#c8443a"/><path d="M12.500 11h3v3h-3z" fill="#f0c65c"/>',
  },
  statue: {
    group: 'decor', name: '마을 지킴이', called: '마을 지킴이를', effect: '말은 없지만 다 보고 있어요', needs: { stone: 40, money: 30 }, months: 2, takes: '두 달', seconds: 3.6,
    icon: '<path d="M5 22h18v4H5z" fill="#a9a498"/><path d="M10 22V6c0-4 8-4 8 0v16z" fill="#a9763f"/><path d="M9 6c0-5 10-5 10 0z" fill="#33302f"/><circle cx="12.300" cy="9" r="1.500" fill="#fff"/><circle cx="15.700" cy="9" r="1.500" fill="#fff"/><circle cx="12.300" cy="9" r=".700" fill="#26242a"/><circle cx="15.700" cy="9" r=".700" fill="#26242a"/><path d="M11.500 13h5v2h-5z" fill="#c8443a"/><path d="M14 16.500v4" stroke="#6b4c34" stroke-width="1.500"/>',
  },
  pond: {
    group: 'decor', name: '연못', called: '연못을', effect: '물소리 한 바가지에 마음이 고요해져요', needs: { stone: 24, water: 14 }, months: 1.5, takes: '한 달 반', seconds: 3.2,
    icon: '<ellipse cx="14" cy="18" rx="12" ry="7" fill="#a5a6a5"/><ellipse cx="14" cy="17.500" rx="9.800" ry="5.300" fill="#4fa9cf"/><path d="M8 17c2-1 4 1 6 0" stroke="#d9f3fb" stroke-width="1.300" fill="none" stroke-linecap="round"/><ellipse cx="18" cy="19" rx="3" ry="1.500" fill="#5f9450"/><path d="M18 18c-2-1-2-3-1-4 .600 1 .600 1 1 1.600.400-.600.400-.600 1-1.600 1 1 1 3-1 4z" fill="#f2a9b8"/>',
  },
  arbor: {
    group: 'decor', name: '정자', called: '정자를', effect: '바람이 먼저 와서 앉아 있어요', needs: { wood: 34, stone: 20 }, months: 2, takes: '두 달', seconds: 3.8,
    icon: '<path d="M1 12c5-1 9-5 13-9 4 4 8 8 13 9l-2 2H3z" fill="#4a5360"/><path d="M6 14h2v9H6zM20 14h2v9h-2zM11 14h1.600v9H11zM15.400 14H17v9h-1.600z" fill="#a8402f"/><path d="M4 21h20v2H4z" fill="#b9824a"/><path d="M3 23h22v3H3z" fill="#a9a498"/><circle cx="14" cy="3" r="1.500" fill="#f0c65c"/>',
  },
  bell: {
    group: 'decor', name: '종탑', called: '종탑을', effect: '댕댕, 종소리가 이웃을 불러 모아요', needs: { silver: 10, stone: 30, wood: 16 }, months: 3, takes: '석 달', seconds: 4,
    icon: '<path d="M4 25h20v-3H4z" fill="#a5a6a5"/><path d="M6 10h2.500v12H6zM19.500 10H22v12h-2.500z" fill="#a8402f"/><path d="M1 11c4-1 6-4 7-7h12c1 3 3 6 7 7z" fill="#4a5360"/><path d="M10 20c1-2 1-3 1-5 0-4 6-4 6 0 0 2 0 3 1 5z" fill="#dfe6ee"/><path d="M10 20h8v1.500h-8z" fill="#97a3b0"/>',
  },
  lion: {
    group: 'decor', name: '옥 사자상', called: '옥 사자상을', effect: '밤에는 마을을 지키고, 낮에는 일터를 응원해요', needs: { jade: 6, stone: 12 }, months: 2, takes: '두 달', seconds: 3.4,
    icon: '<path d="M5 22h18v4H5z" fill="#b5b4af"/><path d="M8 22c0-6 2-9 6-9s6 3 6 9z" fill="#5fae86"/><circle cx="14" cy="9" r="7" fill="#3f8767"/><circle cx="14" cy="10" r="5" fill="#5fae86"/><path d="M11 11h6v3h-6z" fill="#8fd4ac"/><circle cx="12" cy="9" r="1" fill="#22302a"/><circle cx="16" cy="9" r="1" fill="#22302a"/><circle cx="18" cy="20" r="2.200" fill="#f0c65c"/>',
  },
  tower: {
    group: 'decor', name: '돌탑', called: '돌탑을', effect: '돌 하나에 소원 하나', needs: { stone: 5 }, months: 0.5, takes: '보름', seconds: 2.4,
    icon: '<ellipse cx="14" cy="22" rx="9" ry="3.500" fill="#8d8f8f"/><ellipse cx="14" cy="17" rx="7" ry="3.200" fill="#a5a6a5"/><ellipse cx="14" cy="12.500" rx="5" ry="2.700" fill="#b9b7b0"/><ellipse cx="14" cy="8.500" rx="3.300" ry="2.200" fill="#97999a"/><ellipse cx="14" cy="5.300" rx="2" ry="1.700" fill="#c3c1ba"/>',
  },
};

// 지은 건물을 키우는 차례. 내 건물을 누르면 뜨는 창에서 키운다. 몇 번 키웠는지는 건물의 tier에 있다(없으면 0). 모습은 homes.js의 lookOf가 고른다.
// needs, months, takes, seconds는 RECIPES와 같다. gift: 좋아지는 점, verb: 하는 일, name(건물): 바뀌는 이름(verb가 없으면 '…로 키우기'가 된다)
// icon: 모습이 바뀌면 새 그림, keeps: 창고의 칸 수, burns: 때는 것이 바뀌면, rooms: 함께 살 수 있는 이웃 수, quick: 둘레 일터가 몇 배로 모으는지, yields: 이웃이 만드는 것, pens와 stalls: 둘 수 있는 동물과 말의 수
// go: 단추 글자(없으면 '키우기'), done: 다 됐을 때 뜨는 말, story: 되감기에서 하는 말
const GROWS = {
  home: [
    { verb: '한 층 올리기', gift: '위층에 이웃이 한 집 더 살아요', needs: { wood: 30, stone: 20 }, months: 3, takes: '석 달', seconds: 4.6, rooms: 2 },
    { verb: '한 층 더 올리기', gift: '하늘이 한 뼘 더 가까워져요. 이웃도 한 집 더 살아요', needs: { wood: 60, stone: 50 }, months: 4, takes: '넉 달', seconds: 5.2, rooms: 3 },
    { name: ({ home }) => FLAT_NAMES[home] || '아파트', gift: '여섯 집이 함께 살아요. 승강기는 아직이에요', needs: { brick: 60, cement: 30, water: 20, wood: 40, money: 100 }, months: 8, takes: '여덟 달', seconds: 7, rooms: 6,
      icon: '<path d="M6 5h16v21H6z" fill="#ece7da"/><path d="M5 3h18v3H5z" fill="#4f8fb0"/><path d="M9 8h4v3H9zM15 8h4v3h-4zM9 13h4v3H9zM15 13h4v3h-4zM9 18h4v3H9zM15 18h4v3h-4z" fill="#ffd98a"/><path d="M9 11h4v1H9zM15 11h4v1h-4zM9 16h4v1H9zM15 16h4v1h-4z" fill="#a9aeb0"/><path d="M12 22h4v4h-4z" fill="#5f4129"/>' },
  ],
  forge: [
    { name: () => '철공소', gift: '망치 소리가 커졌어요. 가까운 일터가 더 부지런해져요', needs: { stone: 50, wood: 40, iron: 3 }, months: 5, takes: '다섯 달', seconds: 5.6, quick: 1.5,
      icon: '<path d="M5 14h18v11H5z" fill="#b5513a"/><path d="M5 18h18M5 21.500h18" stroke="#8c3a28"/><path d="M6 2h3v10H6zM10.500 5h3v7h-3z" fill="#8c4433"/><path d="M2 15 14 7l12 8z" fill="#5d6876"/><path d="M10 17h8v8h-8z" fill="#3a3f4a"/><path d="M12 20h4v5h-4z" fill="#ff8a2e"/>' },
    { name: () => '공장', gift: '굴뚝이 쉬지 않아요. 벽돌도 만들고, 가까운 일터는 훨씬 빨라져요', needs: { stone: 100, wood: 60, iron: 8 }, months: 8, takes: '여덟 달', seconds: 7, quick: 2, yields: { item: 'brick', month: 8, keep: 40 },
      icon: '<path d="M20 2h4v20h-4z" fill="#a2503c"/><path d="M20 5h4v1.500h-4z" fill="#d3bf98"/><path d="M3 25V14l6-5v5l6-5v5l6-5v16z" fill="#b5513a"/><path d="m3 14 6-5v5l6-5v5l6-5v2l-6 5v-3l-6 5v-3l-6 4z" fill="#4a5360"/><path d="M5 18h4v3H5zM16 18h4v3h-4z" fill="#ffd98a"/><path d="M10.500 18h4v7h-4z" fill="#ff8a2e"/>' },
  ],
  lumber: [
    { name: () => '제재소', gift: '둥근 톱이 윙윙. 통나무가 두부처럼 잘려요. 도끼질보다 세 배는 빨라요', needs: { wood: 50, stone: 30, iron: 3 }, months: 4, takes: '넉 달', seconds: 5.2, yields: { item: 'wood', month: 7, keep: 60 },
      icon: '<path d="M3 25V13h22v12z" fill="#8a5c34"/><path d="m1 14 13-9 13 9z" fill="#5d7350"/><circle cx="14" cy="18" r="6" fill="#c9d0d8"/><path d="m14 10 1.500 2.500h-3zM14 26l1.500-2.500h-3zM22 18l-2.500 1.500v-3zM6 18l2.500 1.500v-3zM19.600 12.400l-.700 2.800-2.100-2.100zM8.400 12.400l.700 2.800 2.100-2.100z" fill="#e9eef4"/><circle cx="14" cy="18" r="1.500" fill="#4a5360"/>' },
    { name: () => '기계 제재소', gift: '증기 기관이 나무를 켜요. 이웃이 쉬어도 톱은 안 쉬어서, 제재소가 하품하는 것처럼 보여요', needs: { brick: 40, cement: 20, copper: 6 }, months: 6, takes: '여섯 달', seconds: 6, yields: { item: 'wood', month: 14, keep: 120, self: 1 },
      icon: '<path d="M20 25V3h4v22z" fill="#8c4433"/><path d="M2 25V13l6-5v5l6-5v5l6-5v17z" fill="#a8573f"/><path d="M8 8v5l-6 0zM14 8v5H8zM20 8v5h-6z" fill="#5d7350"/><circle cx="9" cy="20" r="4.500" fill="#e9eef4"/><circle cx="9" cy="20" r="1.300" fill="#4a5360"/><path d="M14.500 18h4v3h-4z" fill="#ffd968"/>' },
  ],
  patch: [
    { verb: '물길 내기', gift: '도랑이 졸졸졸. 가물어도 밭은 목마를 일이 없어요', done: '물길을 냈어요', story: '밭에 물길을 냈어요', needs: { stone: 30, wood: 20 }, months: 2, takes: '두 달', seconds: 4.4,
      icon: '<path d="M1 25 6 7h16l5 18z" fill="#8a6643"/><path d="M4 25C6 18 9 19 11 14s1-5 2-7h4c-1 4 0 6-2 10s-3 3-4 8z" fill="#6fb7d6"/><path d="M8 25c2-6 4-4 6-9" fill="none" stroke="#c3e6f2" stroke-width="1.300"/><path d="M20 14c-3-1-3-4-2-6 2 1 3 3 2 6zM20 14c2-1 4-3 3-6-2 1-3 3-3 6zM21 23c-3-1-4-4-2-7 2 2 3 4 2 7zM21 23c3-1 4-4 2-7-2 2-3 4-2 7zM7 14c-2-1-2-3-1-5 1 1 2 3 1 5z" fill="#a9d65a"/>' },
    { verb: '농기계 들이기', gift: '탈탈탈! 일손이 없어도 척척 거두고, 이삭 하나 안 흘려요', done: '농기계를 들였어요', story: '밭에 농기계를 들였어요', needs: { iron: 6, brick: 30, copper: 4 }, months: 4, takes: '넉 달', seconds: 5.2, yields: { soil: true, month: 30, keep: 60, self: 1.5 },
      icon: '<path d="M10 6h8l2 7H8z" fill="none" stroke="#8c2f28" stroke-width="2"/><path d="M7 12h17v7H7z" fill="#c8443a"/><path d="M21 6h2v7h-2z" fill="#4a5360"/><circle cx="9" cy="19" r="7" fill="#2b2b2e"/><circle cx="9" cy="19" r="3.500" fill="#f0c65c"/><circle cx="22" cy="21.500" r="4.500" fill="#2b2b2e"/><circle cx="22" cy="21.500" r="2" fill="#f0c65c"/>' },
  ],
  quarry: [
    { name: () => '큰 채석장', gift: '기중기가 큰 돌도 번쩍 들어요. 정으로 쪼던 때보다 세 배는 빨라요', needs: { wood: 50, stone: 40, iron: 3 }, months: 4, takes: '넉 달', seconds: 5.2, yields: { item: 'stone', month: 6, keep: 60 },
      icon: '<path d="M1 25v-7h7v-6h8V7h11v18z" fill="#969899"/><path d="M1 18h7v2H1zM8 12h8v2H8zM16 7h11v2H16z" fill="#cfccc2"/><path d="M7 12V3l12 3" fill="none" stroke="#8a5c34" stroke-width="2"/><path d="M3 6V4l4-1" fill="none" stroke="#e6d3a4"/><path d="M1 6h5v4H1z" fill="#c0beb6"/>' },
    { name: () => '기계 채석장', gift: '돌 깨는 기계가 우르릉. 일손이 없어도 혼자, 그것도 훨씬 빨리 깨요', needs: { brick: 40, cement: 20, copper: 6 }, months: 6, takes: '여섯 달', seconds: 6, yields: { item: 'stone', month: 13, keep: 120, self: 1 },
      icon: '<path d="M2 25V14h9v11z" fill="#e0a83a"/><path d="M1 9h11l-3 5H4z" fill="#4a5360"/><path d="m4 8 2-4 4 1 1 4z" fill="#a4a7ab"/><path d="m11 21 9-13" stroke="#3a3f4a" stroke-width="2.500"/><path d="M18 10h8v9h-8z" fill="#dfe3e6"/><path d="M18 19h8l-3 3h-2zM18 13h8" fill="#6f7b8a" stroke="#e0a83a" stroke-width="1.300"/><path d="M19 22v3M25 22v3" stroke="#4a5360" stroke-width="1.500"/>' },
  ],
  loom: [
    { name: () => '방직소', gift: '베틀이 늘었어요. 달칵 소리도 곱절이에요', needs: { wood: 50, stone: 20, seed: 6 }, months: 4, takes: '넉 달', seconds: 5.2, yields: { item: 'cloth', month: 4, keep: 40 },
      icon: '<path d="M4 25V10h20v15z" fill="#efe2c8"/><path d="m1 11 13-8 13 8z" fill="#b5694a"/><path d="M4 16h20" stroke="#8a5c34" stroke-width="1.500"/><path d="M6 17h4v8H6z" fill="#c8443a"/><path d="M12 17h4v8h-4z" fill="#3f7fc4"/><path d="M18 17h4v8h-4z" fill="#f0c65c"/><path d="M8 12h3v3H8zM17 12h3v3h-3z" fill="#5f4129"/>' },
    { name: () => '방직 공장', gift: '기계 베틀이 밤새 짜요. 졸지도 않아요', needs: { brick: 50, cement: 20, copper: 6 }, months: 6, takes: '여섯 달', seconds: 6, yields: { item: 'cloth', month: 6, keep: 80, self: 1 },
      icon: '<path d="M3 25V9h22v16z" fill="#a35a48"/><path d="M11 25V4h6v21z" fill="#8c4433"/><path d="m10 5 4-4 4 4z" fill="#5a6a80"/><circle cx="14" cy="8" r="2" fill="#fbf8f0"/><path d="M5 12h2v3H5zM8 12h2v3H8zM18 12h2v3h-2zM21 12h2v3h-2zM5 18h2v3H5zM8 18h2v3H8zM18 18h2v3h-2zM21 18h2v3h-2z" fill="#ffd968"/><path d="M12.500 19h3v6h-3z" fill="#5f4129"/>' },
  ],
  well: [
    { name: () => '펌프 우물', gift: '손잡이를 저으면 깊은 물이 콸콸 올라와요', needs: { stone: 30, wood: 16, iron: 2 }, months: 2, takes: '두 달', seconds: 4.2, yields: { item: 'water', month: 10, keep: 60, alone: true },
      icon: '<path d="M10 9h5v14h-5z" fill="#3f8f78"/><path d="M8 23h9v2H8z" fill="#4a5360"/><path d="M15 11h6v5h-2.500v-2.500H15z" fill="#3f8f78"/><circle cx="12.500" cy="7" r="2.500" fill="#e0a83a"/><path d="M11 7 4 14" stroke="#8a5c34" stroke-width="2" stroke-linecap="round"/><path d="M19.700 17c1.700 2 2.300 3 2.300 4a2.300 2.300 0 0 1-4.600 0c0-1 .600-2 2.300-4z" fill="#55b7e0"/>' },
    { name: () => '급수탑', gift: '높은 통에 물을 모아 창고까지 보내요. 물 긷기는 이제 안녕', needs: { cement: 30, brick: 20, iron: 4 }, months: 5, takes: '다섯 달', seconds: 5.6, yields: { item: 'water', month: 30, keep: 90, alone: true, piped: true, most: 150 },
      icon: '<path d="M6 5h16v9H6z" fill="#7fb6cc"/><path d="m5 5 9-4 9 4z" fill="#4a7a8c"/><path d="M5 13h18v2H5z" fill="#4a5360"/><path d="M8 15 6 26M20 15l2 11M7.500 20h13M14 15v11" stroke="#5c6676" stroke-width="1.600"/><path d="M14 6.500c1.700 2 2.300 2.500 2.300 3.500a2.300 2.300 0 0 1-4.600 0c0-1 .600-1.500 2.300-3.500z" fill="#f7fbfd"/>' },
  ],
  depot: [
    { name: () => '큰 창고', gift: '안쪽에서 부르면 메아리가 돌아와요', needs: { wood: 70, stone: 50 }, months: 5, takes: '다섯 달', seconds: 5.6, keeps: 25,
      icon: '<path d="M3 25V13l3-6 8-4 8 4 3 6v12z" fill="#a8503c"/><path d="m2 13 3.500-7L14 2l8.500 4L26 13" fill="none" stroke="#5a5f6a" stroke-width="2.200"/><path d="M8 14h12v11H8z" fill="#c25a44"/><path d="M8 14h12v11H8zM14 14v11M8 14l6 11M20 14l-6 11" fill="none" stroke="#f1eadb" stroke-width="1.100"/><path d="M12 7h4v4h-4z" fill="#ffd968"/>' },
    { name: () => '물류 창고', gift: '재료가 넘칠 걱정은 접어두세요', needs: { brick: 60, cement: 50, iron: 4 }, months: 7, takes: '일곱 달', seconds: 6.4, keeps: 60,
      icon: '<path d="M2 25V13C2 7 7 4 14 4s12 3 12 9v12z" fill="#8fa1ad"/><path d="M4 25V14h20v11z" fill="#dfe3e6"/><path d="M5.500 17h5v8h-5zM17.500 17h5v8h-5z" fill="#c3ccd6"/><path d="M11.500 17h5v8h-5z" fill="#ffd968"/><path d="M5 15.500h6M11 15.500h6M17 15.500h6" stroke="#e0a83a" stroke-width="1.800"/><path d="M11.500 7h5v4.500h-5z" fill="#b98449"/>' },
  ],
  dynamo: [
    { name: () => '석유 발전소', gift: '석탄 대신 석유로 더 힘차게 돌아요', needs: { iron: 10, brick: 40, cement: 40, copper: 10 }, months: 7, takes: '일곱 달', seconds: 6.4, burns: { item: 'oil', month: 2, boost: 3 },
      icon: '<path d="M2 25V14h14v11z" fill="#dfe3e6"/><path d="M2 21h14v4H2z" fill="#3f6f9c"/><path d="M4 14V3h3v11zM10 14V3h3v11z" fill="#f4f1ea"/><path d="M4 5h3v2H4zM10 5h3v2h-3zM4 9h3v2H4zM10 9h3v2h-3z" fill="#c8443a"/><path d="M4 16h2v3H4zM8 16h2v3H8zM12 16h2v3h-2z" fill="#ffd968"/><path d="M18 25V14c0-2 8-2 8 0v11z" fill="#c8443a"/><path d="m22.500 15-3 5h2l-.500 4 3-5h-2z" fill="#ffd968"/>' },
  ],
  cement: [
    { name: () => '큰 시멘트 공장', gift: '길게 누운 가마가 빙글빙글. 혼자서도 잘 돌아요', needs: { brick: 50, stone: 60, copper: 8, iron: 6 }, months: 6, takes: '여섯 달', seconds: 6, yields: { item: 'cement', month: 8, keep: 90, self: 1, most: 360, uses: { stone: 2, water: 1 } },
      icon: '<path d="M2 25V6h4v19zM7 25V4h4v21z" fill="#d9d6cc"/><path d="M2 9h4M7 8h4" stroke="#3f7fc0" stroke-width="1.500"/><path d="m5 19 19-6v5L5 24z" fill="#b8744c"/><path d="m9 17.700 0 5M15 15.800v5M20 14.200v5" stroke="#4a5360" stroke-width="1.800"/><path d="M22 25V4h3v21z" fill="#e9e6dc"/><path d="M22 6h3v2h-3z" fill="#c8443a"/>' },
  ],
  smelter: [
    { name: () => '제철소', gift: '쇳물이 강물처럼 흘러요. 일손이 없어도, 네 배는 빨리 강철이 쌓여요', needs: { brick: 60, cement: 50, copper: 10, steel: 8 }, months: 8, takes: '여덟 달', seconds: 6.8, yields: { item: 'steel', month: 8, keep: 60, self: 1, most: 100, leave: 20, uses: { iron: 2, coal: 1 } },
      icon: '<path d="M22 25V2h4v23z" fill="#e9e6dc"/><path d="M22 4h4v2.500h-4zM22 9h4v2.500h-4z" fill="#c8443a"/><path d="M10 25 11.500 14 13 7h6l1.500 7L22 25z" fill="#5c6676"/><path d="M10.500 12h11v2h-11zM10 18h12v2H10z" fill="#e0a83a"/><path d="M14 7V3h4v4z" fill="#6f7b8a"/><path d="M14 3.500 5 7v5" fill="none" stroke="#6f7b8a" stroke-width="2"/><path d="M1.500 25V13a2.500 2.500 0 0 1 5 0v12zM6 25V13a2.500 2.500 0 0 1 4 0v12z" fill="#c3ccd6"/><path d="M1.500 17h8.500" stroke="#c8443a" stroke-width="1.500"/><path d="M12 23h8l3 4H9z" fill="#ff8a2e"/><path d="M12 21.500h8V24h-8z" fill="#ffd968"/>' },
  ],
  ironmine: [
    { name: () => '큰 철광산', gift: '탑을 세워 더 깊이, 세 배는 빨리 파요. 아래쪽 철은 아직 그대로예요', needs: { wood: 80, stone: 70, iron: 4 }, months: 5, takes: '다섯 달', seconds: 5.6, yields: { item: 'iron', month: 2.2, keep: 60 },
      icon: '<path d="M1 25h26l-4-7h-4l-2-4H7l-2 5H3z" fill="#a65f42"/><path d="M12 25 16 6h3l4 19M14 16h7M13 21h9" fill="none" stroke="#a9763f" stroke-width="1.800"/><circle cx="17.500" cy="5" r="3" fill="none" stroke="#4a5360" stroke-width="1.700"/><path d="m3 14 3-2 3 2v3l-3 2-3-2z" fill="#8d9cb0"/>' },
    { name: () => '기계 철광산', gift: '증기 삽이 밑바닥까지 숟가락으로 뜨듯 푹푹 퍼 올려요', needs: { brick: 40, cement: 30, copper: 8, oil: 10 }, months: 7, takes: '일곱 달', seconds: 6.4, yields: { item: 'iron', month: 5, keep: 90, self: 1 },
      icon: '<path d="M1 25h26l-3-4H4z" fill="#a65f42"/><path d="M3 18h12v3H3z" fill="#3a3f4a"/><path d="M4 10h9v8H4z" fill="#e0a83a"/><path d="M9 12h3v3H9z" fill="#ffd968"/><path d="M5 10V5h2v5z" fill="#4a5360"/><path d="m12 13 9-9 3 10" fill="none" stroke="#c8443a" stroke-width="2"/><path d="M21 14h6v4l-4 1z" fill="#6f7b8a"/>' },
  ],
  derrick: [
    { name: () => '유전', gift: '펌프가 더 깊은 데까지 끄덕끄덕. 하루 종일 맞장구를 치면서 훨씬 빨리 뽑아요', needs: { iron: 14, brick: 30, cement: 40 }, months: 6, takes: '여섯 달', seconds: 6.4, yields: { item: 'oil', month: 4, keep: 120, self: 2 },
      icon: '<path d="M2 25h24" stroke="#8d8b86" stroke-width="2.500"/><path d="m8 24 4-13 4 13" fill="none" stroke="#e0a83a" stroke-width="2"/><path d="m3 12 17-4" stroke="#e0a83a" stroke-width="2.800"/><path d="M19 4c4 1 5 6 3 10l-3-1z" fill="#e0a83a"/><path d="M22.500 13v11" stroke="#6f7b8a" stroke-width="1.300"/><path d="M2 11h4v5H2z" fill="#c8443a"/><path d="M4 16v7" stroke="#6f7b8a" stroke-width="1.600"/>' },
  ],
  ranch: [
    { name: () => '큰 목장', gift: '울타리를 넓혔어요. 동물들이 달리기 시합을 해요', needs: { wood: 70, stone: 40 }, months: 5, takes: '다섯 달', seconds: 5.6, pens: 12, yields: { item: 'hide', keep: 40, herd: true },
      icon: '<path d="M6 17V9l3-4 5-2 5 2 3 4v8z" fill="#b23a2e"/><path d="M4.500 10 8.500 4 14 1.500 19.500 4l4 6-1.500 1-3.500-5.500L14 3.500 9.500 5.500 6 11z" fill="#5d6876"/><path d="M10.500 10h7v7h-7z" fill="#f3eee4"/><path d="m11 10.500 6 6M17 10.500l-6 6" stroke="#b23a2e" stroke-width="1.200"/><path d="M1 19h26M1 23h26" stroke="#f3eee4" stroke-width="2"/><path d="M3 15v11M10 16v10M18 16v10M25 15v11" stroke="#c9c0ac" stroke-width="2"/>' },
  ],
  stable: [
    { name: () => '큰 마구간', gift: '방이 여섯 개. 말들도 독방을 좋아해요', needs: { wood: 64, stone: 40 }, months: 5, takes: '다섯 달', seconds: 5.6, stalls: 6,
      icon: '<path d="M3 13h22v13H3z" fill="#efe6d2"/><path d="M1 14 6 7h16l5 7z" fill="#4f6f8a"/><path d="M9 3h10v4H9z" fill="#efe6d2"/><path d="M7.500 4 14 .5 20.500 4z" fill="#4f6f8a"/><path d="M11 4h2v2h-2zM15 4h2v2h-2z" fill="#ffd98a"/><path d="M4.500 16h5v10h-5zM11.500 16h5v10h-5zM18.500 16h5v10h-5z" fill="#4f3a2a"/><path d="M4.500 22h5v4h-5zM11.500 22h5v4h-5zM18.500 22h5v4h-5z" fill="#a9743f"/><path d="M6 22c0-3 0-4 1.500-4.500l2 2-1.500 1V22zM13 22c0-3 0-4 1.500-4.500l2 2-1.500 1V22zM20 22c0-3 0-4 1.500-4.500l2 2-1.500 1V22z" fill="#c98548"/>' },
  ],
  pit: [
    { name: ({ ore }) => `큰 ${ore ? `${ITEMS[ore].name} ` : ''}광산`, gift: '탑을 세워 더 깊이, 세 배는 빨리 파요. 얕은 데서 못 본 보물이 또 나와요', needs: { wood: 60, stone: 50, iron: 3 }, months: 5, takes: '다섯 달', seconds: 5.6, yields: { plus: 1.2, keep: 60 },
      icon: '<path d="M1 25 8 11l6 5 5-5 8 14z" fill="#8d857b"/><path d="M5 25v-6c0-3 8-3 8 0v6z" fill="#17151a"/><path d="M4 25v-8h2v8zM12 25v-8h2v8zM3 16h12v2H3z" fill="#a9763f"/><path d="m17 25 2.500-18h1L23 25M17.500 20h5M18.500 14h3" stroke="#a9763f" stroke-width="1.600" fill="none"/><circle cx="20" cy="5.500" r="3.500" fill="none" stroke="#4a5360" stroke-width="1.600"/>' },
    { name: ({ ore }) => `${ore ? `${ITEMS[ore].name} ` : ''}기계 광산`, gift: '증기 기관이 산 밑바닥까지 쉬지 않고 캐요. 산이 간지러워해요', needs: { brick: 40, cement: 20, copper: 8, coal: 20 }, months: 7, takes: '일곱 달', seconds: 6.4, yields: { plus: 2.5, keep: 90, self: 1 },
      icon: '<path d="M1 25 8 13l6 4 5-4 8 12z" fill="#8d857b"/><path d="M2 14h9v11H2z" fill="#b5513a"/><path d="M1 12h11v2H1z" fill="#4a5360"/><path d="M3 4h3v8H3z" fill="#8c4433"/><path d="M5 17h3v4H5z" fill="#ffd98a"/><path d="m15 25 3-17h2l3 17M16 19h6M17 13h4" stroke="#5c6676" stroke-width="1.700" fill="none"/><circle cx="17" cy="5.500" r="3" fill="none" stroke="#4a5360" stroke-width="1.500"/><circle cx="22" cy="5.500" r="3" fill="none" stroke="#4a5360" stroke-width="1.500"/>' },
  ],
  carworks: [
    { name: () => '큰 자동차 공장', gift: '조립 줄이 쉬지 않아요. 짐차도 내 화물차도 짐을 훨씬 많이 실어요', needs: { brick: 40, cement: 20, copper: 6, steel: 10 }, months: 6, takes: '여섯 달', seconds: 6, hauls: 1.5, hold: 10,
      icon: '<path d="M22 3h3v12h-3z" fill="#8c4433"/><path d="M1 13V8.500l6-3.500v4l6-4v4l6-4V13z" fill="#4a5f6e"/><path d="M1 12h26v13H1z" fill="#b5654a"/><path d="M3 14.500h22V25H3z" fill="#33363c"/><path d="M3 14.500h22v1.500H3z" fill="#ffd98a"/><path d="M5 20.500c0-1.700.8-2.200 2.400-2.200h2.800c1.800 0 2.800.6 2.800 2.200v1.700H5z" fill="#7fc4b2"/><path d="M15 17h5l1.500 1.800H24v3.400h-9z" fill="#3f7fb5"/><circle cx="7" cy="22.700" r="1.400" fill="#17181a"/><circle cx="11.200" cy="22.700" r="1.400" fill="#17181a"/><circle cx="17" cy="22.700" r="1.400" fill="#17181a"/><circle cx="22" cy="22.700" r="1.400" fill="#17181a"/><path d="M2 24h24v1.500H2z" fill="#e0a83a"/>' },
  ],
  garage: [
    { verb: '짐차 한 대 더 들이기', go: '들이기', done: '짐차 두 대', gift: '짐차 두 대가 번갈아 떠나요. 저쪽 창고가 심심할 틈이 없어요', needs: { steel: 5, wood: 24 }, months: 3, takes: '석 달', seconds: 4.6, trucks: 2, story: '짐차를 한 대 더 들였어요' },
    { verb: '짐차 한 대 더 들이기', go: '들이기', done: '짐차 세 대', gift: '세 대가 줄지어 달려요. 빵빵 소리가 끊이지 않아요', needs: { steel: 5, wood: 30, copper: 4 }, months: 4, takes: '넉 달', seconds: 4.6, trucks: 3, story: '짐차가 세 대가 됐어요' },
  ],
  station: [
    { verb: '기관차 들이기', go: '들이기', done: '기관차 완성', gift: '기차가 역 사이를 오가요. 멀리 있는 창고도 함께 써요', needs: { steel: 12, copper: 6, coal: 10 }, months: 6, takes: '여섯 달', seconds: 6, steam: 1, story: '기관차를 들였어요' },
    { verb: '화차 더 달기', go: '달기', done: '화차 두 칸 더', gift: '꼬리가 길어질수록 짐도 많아져요', needs: { steel: 6, wood: 40 }, months: 4, takes: '넉 달', seconds: 5, steam: 2, story: '기차에 화차를 더 달았어요' },
  ],
  hearth: [
    { name: () => '돌 광장', gift: '돌을 깔고 의자를 놓았어요. 장날이면 발 디딜 틈이 없어요', needs: { stone: 90, wood: 40 }, months: 4, takes: '넉 달', seconds: 5.2, yields: { gift: 1.6, keep: 60, alone: true, piped: true },
      icon: '<ellipse cx="14" cy="20" rx="13" ry="6" fill="#b5b4af"/><path d="M3 18.500 25 21M7 15.500l14 9M21 15.500l-14 9" stroke="#85878a"/><path d="M9 14h10l-2 6h-6z" fill="#85878a"/><path d="M14 2c1.500 4 5 5 5 9a5 5 0 0 1-10 0c0-3 2-4 2-6 1.500.8 2 1.500 2 3 .8-1.500 1.500-3.500 1-6z" fill="#ff8a2e"/><path d="M14 9c.8 2 2.500 2.500 2.500 4.500a2.500 2.500 0 0 1-5 0C11.500 11.500 13.200 11 14 9z" fill="#ffd98a"/>' },
    { name: () => '분수 광장', gift: '물줄기가 춤을 춰요. 동전을 던지면 소원 하나쯤은 들어줄지도 몰라요', needs: { cement: 40, brick: 40, water: 30, copper: 6 }, months: 6, takes: '여섯 달', seconds: 6, yields: { gift: 2.5, keep: 90, alone: true, piped: true },
      icon: '<ellipse cx="14" cy="22" rx="13" ry="5" fill="#b5b4af"/><path d="M4 18h20l-2 5H6z" fill="#969899"/><ellipse cx="14" cy="18" rx="10" ry="2.600" fill="#5fb7d6"/><path d="M12.800 10h2.400v8h-2.400z" fill="#85878a"/><path d="M8 9h12l-2.500 2.600h-7z" fill="#c0beb6"/><path d="M14 3v5M14 4c-3-2-5 1-5 4M14 4c3-2 5 1 5 4M8.500 10.500C6 11 6 14 6 17M19.500 10.500C22 11 22 14 22 17" fill="none" stroke="#5fb7d6" stroke-width="1.700" stroke-linecap="round"/>' },
  ],
  // 항구를 키우면 창고가 넓어지고 배가 는다.
  harbor: [
    { name: () => '큰 항구', gift: '돌 부두에 기중기까지! 배 두 척이 번갈아 떠나요', needs: { stone: 80, brick: 40, iron: 6 }, months: 6, takes: '여섯 달', seconds: 5.8, keeps: 20, ships: 2,
      icon: '<path d="M0 20h28v8H0z" fill="#4fa8cf"/><path d="M0 24c3.500-2 5.500 2 9 0s5.500 2 9 0 5.500 2 10 0" fill="none" stroke="#d9f3fb" stroke-width="1.300"/><path d="M0 18h28v4H0z" fill="#a9a79c"/><path d="M1 9l4-3 4 3v9H1zM9 9l4-3 4 3v9H9z" fill="#a8583f"/><path d="m0 9.500 5-4 4 3 4-3 5 4" fill="none" stroke="#5a5f6a" stroke-width="1.500"/><path d="M3 12h4v6H3z" fill="#3f6f9c"/><path d="M11 12h4v6h-4z" fill="#4f7a5a"/><path d="M19 12h6v6h-6z" fill="#c8443a"/><path d="M21 12 26 3M24 12l2-9M26 3v6" stroke="#e0a83a" stroke-width="1.500" fill="none"/><path d="M24.500 9h3v3h-3z" fill="#c79a5b"/>' },
    { name: () => '화물 항구', gift: '커다란 크레인이 컨테이너를 척척 올려요. 배 세 척이 쉴 틈이 없어요', needs: { cement: 50, steel: 14, oil: 10 }, months: 8, takes: '여덟 달', seconds: 6.4, keeps: 50, ships: 3,
      icon: '<path d="M0 21h28v7H0z" fill="#4fa8cf"/><path d="M0 25c3.500-2 5.500 2 9 0s5.500 2 9 0 5.500 2 10 0" fill="none" stroke="#d9f3fb" stroke-width="1.300"/><path d="M0 19h28v3.500H0z" fill="#b9bab7"/><path d="M4 19V7M12 19V7M4 13h8M1 7h25M8 2v5M8 2 1 7M8 2l17 5" fill="none" stroke="#e8742e" stroke-width="1.700"/><path d="M20 7v4" stroke="#3a3f4a"/><path d="M16.500 11h7v3.500h-7z" fill="#3f7fc0"/><path d="M14 15.500h6V19h-6z" fill="#c8503c"/><path d="M20.500 15.500h6V19h-6z" fill="#4f8f6a"/><path d="M5.500 15.500h5V19h-5z" fill="#e0a83a"/>' },
  ],
  // 비행장을 키우면 창고가 넓어지고 더 크고 빠른 비행기가 온다. 비행기마다 싣는 양은 airport.js의 AIRPORT.carry
  airport: [
    { name: () => '공항', gift: '아스팔트 활주로에 관제탑까지! 프로펠러가 두 개 달린 비행기 두 대가 오가요', needs: { brick: 70, steel: 12, copper: 6, glass: 6 }, months: 8, takes: '여덟 달', seconds: 6.4, keeps: 16, planes: 2,
      icon: '<path d="M0 21h28v7H0z" fill="#5d5f66"/><path d="M2 24.500h4M9 24.500h4M16 24.500h4M23 24.500h4" stroke="#f1ede2" stroke-width="1.500"/><path d="M1 13h17v8H1z" fill="#efe2c8"/><path d="M6 9h7v12H6z" fill="#fbf6e9"/><path d="M0 13l3-3h3v3zM13 13v-3h3l3 3zM5 9l4.500-3.500L14 9z" fill="#8c4a36"/><path d="M7.500 12h4v9h-4zM2.500 15h2v2.500h-2zM14.500 15h2v2.500h-2z" fill="#ffd98a"/><path d="M22 9h3v12h-3z" fill="#fbf6e9"/><path d="M20 4h7l-1 5h-5z" fill="#ffd98a"/><path d="M19.500 2.500h8V4h-8z" fill="#4a5360"/>' },
    { name: () => '국제공항', gift: '물결 지붕 아래로 온 세상 말이 들려요. 제트기는 구름줄을 그리며 두 배로 실어요', needs: { cement: 90, steel: 16, glass: 14, oil: 14 }, months: 10, takes: '열 달', seconds: 7, keeps: 40, planes: 2,
      icon: '<path d="M0 21h28v7H0z" fill="#5d5f66"/><path d="M2 24.500h4M9 24.500h4M16 24.500h4M23 24.500h4" stroke="#f1ede2" stroke-width="1.500"/><path d="M1 13h18v8H1z" fill="#7fb4cc"/><path d="M4 13v8M7 13v8M10 13v8M13 13v8M16 13v8" stroke="#f4f1ea"/><path d="M0 13c4-5 6 1 10-2s6-1 10 2v1.500H0z" fill="#f4f1ea"/><path d="M22.500 8h3v13h-3z" fill="#f4f1ea"/><path d="M20.500 3h7l-1 5h-5z" fill="#ffd98a"/><path d="M20 1.500h8V3h-8z" fill="#4a5360"/><path d="M2 5 14 1.500c2-.500 3.500 0 3 1L5 7z" fill="#f7f4ec"/><path d="M8 5l2 4 1.500-.500L11 4zM2 5 .500 1.500 2 1l2.500 3z" fill="#3a5fa8"/>' },
  ],
  // 버스는 이어진 정류장 가운데 한 곳에서 들인다. 정류장의 모습은 그대로다.
  stop: [
    { verb: '버스 들이기', go: '들이기', done: '버스 완성', gift: '정류장마다 서서 이웃을 태워요. 이제 집이 멀어서 지각했다는 말은 못 해요', needs: { steel: 10, wood: 40 }, months: 4, takes: '넉 달', seconds: 5, buses: 1, story: '이웃이 타고 다닐 버스를 들였어요' },
    { verb: '버스 한 대 더 들이기', go: '들이기', done: '버스 두 대', gift: '방금 놓쳤어도 다음 버스가 금방 와요', needs: { steel: 10, copper: 6, wood: 20 }, months: 4, takes: '넉 달', seconds: 5, buses: 2, story: '버스가 두 대로 늘었어요' },
    { verb: '버스 한 대 더 들이기', go: '들이기', done: '버스 세 대', gift: '이제 누구나 앉아서 가요. 창가 자리는 그래도 먼저 온 사람 것이에요', needs: { steel: 12, glass: 6, copper: 6 }, months: 5, takes: '다섯 달', seconds: 5, buses: 3, story: '버스가 세 대로 늘었어요' },
  ],
  // 헬기장은 커지지 않고, 그 위에서 헬리콥터를 조립한다. 끝까지 하면 헬리콥터가 생기고 tier가 0으로 돌아간다(life.js의 takeOver).
  helipad: [
    { verb: '몸통 조립하기', go: '조립하기', done: '몸통 완성', gift: '동그란 유리 조종석부터 만들어요', needs: { steel: 16, glass: 6, copper: 4 }, months: 5, takes: '다섯 달', seconds: 6, story: '헬리콥터 몸통을 만들었어요' },
    { verb: '엔진 달기', go: '달기', done: '엔진 완성', gift: '심장을 얹어요. 부르릉!', needs: { steel: 14, oil: 20, money: 200 }, months: 6, takes: '여섯 달', seconds: 6, story: '헬리콥터에 엔진을 달았어요' },
    { verb: '날개 달기', go: '달기', done: '헬리콥터 완성', gift: '날개만 달면 이제 날 수 있어요', needs: { steel: 10, copper: 10 }, months: 5, takes: '다섯 달', seconds: 6, story: '헬리콥터에 날개를 달았어요' },
  ],
};
const stepsOf = (kind) => GROWS[kind] || GROWS[RECIPES[kind].group] || [];
const stepOf = ({ kind, tier = 0 }) => stepsOf(kind)[tier - 1]; // 지금 단계. 키운 적이 없으면 undefined
const nextOf = ({ kind, tier = 0 }) => stepsOf(kind)[tier]; // 다음 단계. 다 키웠으면 undefined
// 지은 건물의 이름. 나라마다 다른 이름은 styles.js와 decors.js의 STYLE_NAMES에 있다.
// label: 차고에 붙인 이름, seat: 맡은 마을의 모닥불이면 그 마을
const titleOf = (item) => item.label || (item.seat ? `${VILLAGES[item.seat].name} ` : '') + (item.field ? `${item.field} ` : '') + (stepOf(item)?.name?.({ ...item, home: dressOf(item) }) || STYLE_NAMES[item.kind]?.[dressOf(item)] || `${item.ore ? `${ITEMS[item.ore].name} ` : ''}${RECIPES[item.kind].name}${RECIPES[item.kind].land && !item.tier && !HOME_SIZE[item.kind].moves ? ' 터' : ''}`); // 나라의 명소는 터부터 닦는다(wonders.js).
const pictureOf = (item) => (isPatch(item) && ITEMS[soilOf(item).crop].icon) || stepOf(item)?.icon || RECIPES[item.kind].icon;
// 이웃이 거기서 모으는 것. 광산은 산맥마다(mines.js), 모닥불은 나라마다(rebuild.js), 밭은 심은 것마다(crops.js) 다르다.
const yieldsOf = (item) => {
  const yields = stepOf(item)?.yields || RECIPES[item.kind].yields;
  if (yields?.gift) return giftOf(item.seat, yields);
  if (yields?.soil) return harvestOf(item, yields);
  return yields?.plus ? digOf(item.ore, yields) : yields;
};
const keepsIn = (item) => stepOf(item)?.keeps || RECIPES[item.kind].keeps || 0; // 창고의 칸 수. 창고가 아니면 0
const burnsOf = (item) => stepOf(item)?.burns || RECIPES[item.kind].burns; // 꺼내서 때는 것. 없으면 undefined
// 건물 창에서 켜고 끌 수 있는 것이면 그 스위치의 이름. 없으면 ''. 끈 것은 건물의 off에 적힌다: 일손도 재료도 쓰지 않고, 창고와 항구와 공항은 저절로 들어오고 나가는 것이 멈춘다.
const switchOf = (item) => {
  const yields = yieldsOf(item);
  if (keepsIn(item) || RECIPES[item.kind].power) return '가동';
  if (!yields || item.seat || yields.soil || (yields.alone && !yields.piped)) return ''; // 모닥불, 밭, 우물은 저절로 되는 것이라 끌 것이 없다.
  return { ranch: '가죽 모으기', forge: '벽돌 굽기' }[item.kind] || '가동';
};
// 그 창고에 그 물건이 저절로 들어가도 되는지. only: 창고마다 고른 '넣을 물건'들(없으면 가리지 않는다). 손으로 넣는 것은 언제나 된다.
const takesIn = ({ off, only }, id) => !off && (!only?.length || only.includes(id));
const timesOf = (n) => (n === 2 ? '두 배' : `${n}배`);
const roomsOf = (item) => stepOf(item)?.rooms || 1;
const funOf = (item) => stepOf(item)?.fun || RECIPES[item.kind].fun || 1; // 편의시설 몇 가지로 치는지
function verbOfGrow(item) {
  const { verb, name } = nextOf(item);
  return verb || `${name(item)}${intoOf(name(item))} 키우기`;
}

// 나라의 명소는 여기 없다. 터의 표지판과 의뢰에서 짓는다.
const GROUPS = { tool: '도구', ride: '탈것', work: '일터', home: '집', place: '편의시설', city: '도시', road: '길', decor: '꾸미기', bag: '가방' };
// 묶음마다 맨 위에 적는 한마디. 화면 글자는 이렇게 고정된 말로 하고, 계속 바뀌는 값은 재료 개수만 보여준다.
const TAB_WORDS = {
  tool: '좋은 연장 하나면 하루가 길어져요', ride: '멀리 갈수록 이야깃거리가 늘어요', work: '일터 가까이에 빈집을 두면 이웃이 이사 와서 일해요', home: '같은 집도 짓는 나라에 따라 모습이 달라요', place: '쉴 곳이 있으면 이웃이 신나서 재료를 더 모아요',
  city: '이웃이 모이면 가게가 서고, 가게가 모이면 도시가 돼요. 차도 곁을 누르면 길가에 나란히 서요',
  road: '이어야 길이에요. 집과 일터, 역과 역을 이어봐요', decor: '여러 가지로 꾸밀수록 이웃이 신나서 재료를 더 모아요', food: '낚은 것과 거둔 것으로 한 그릇. 부탁을 들어준 나라가 늘면 차림표도 늘어요', bag: '한 칸에 30개까지 쌓여요. 창고와 배, 화물차의 짐은 그 곁에서 열어요',
};
const wordOf = (say, item) => (typeof say === 'function' ? say(item) : say); // 관저처럼 나라마다 다른 말은 건물을 받는 함수다.
const aboutOf = (item) => wordOf(stepOf(item)?.gift || RECIPES[item.kind].about || RECIPES[item.kind].effect, item); // 지은 건물을 소개하는 한마디
const tabOf = (id) => RECIPES[id].tab || RECIPES[id].group; // 만들기 화면의 어느 묶음에 있는지
const svgOf = (icon) => `<svg viewBox="0 0 28 28" aria-hidden="true">${icon}</svg>`;
// 돈을 동전 그림과 숫자로. 그림을 넣을 수 없는 글 속에서는 COIN을 붙여 적는다.
const moneyTag = (n) => `<span class="coin"><svg viewBox="3 3 22 22" role="img" aria-label="돈">${MONEY_ICON}</svg>${n}</span>`;

const STACK = 30; // 한 칸에 같은 물건을 이만큼까지 쌓는다.

// 개수를 정하는 막대와 −, + 단추. change(개수)
// 돌려주는 것: show(지금 개수, 가장 많은 개수)
function buildAmount({ range, less, more, text }, change) {
  range.addEventListener('input', () => change(Number(range.value)));
  range.addEventListener('pointerup', () => range.blur()); // 손을 떼면 방향키가 다시 걷기에 쓰이게 한다.
  less.addEventListener('click', () => change(Number(range.value) - 1));
  more.addEventListener('click', () => change(Number(range.value) + 1));
  return (many, most) => {
    Object.assign(range, { max: most, value: many, disabled: most === 1 });
    range.setAttribute('aria-valuetext', `${many}개`);
    text.textContent = `${many}개`;
    less.disabled = many <= 1;
    more.disabled = many >= most;
  };
}

const emptyBag = () => Object.fromEntries(Object.keys(ITEMS).map((id) => [id, 0]));
const bagSize = (owned) => Object.entries(RECIPES).reduce((sum, [id, { room = 0 }]) => sum + (owned(id) ? room : 0), LIFE.bag); // 큰 가방까지 셈한 가방 칸 수
const cellsOf = (things) => Object.values(things).reduce((all, n) => all + Math.ceil(n / STACK), 0); // 물건이 차지한 칸
// 그 물건을 더 담을 수 있는 개수: 쌓다 만 칸의 남은 자리와 빈칸
const roomFor = (things, size, id) => Math.max(size - cellsOf(things), 0) * STACK + Math.ceil(things[id] / STACK) * STACK - things[id];

// 물건을 담는 곳을 함께 다룬다: 가방('bag'), 화물차의 짐칸('load'), 헬리콥터의 짐칸('trunk'), 배의 짐칸('hold'), 창고('depot').
// size(): 가방 칸, boxes(): 가방 말고 가진 것 [{ id, things 담긴 것, size 칸, near 가까이 있어서 쓸 수 있는지, takes(물건) 저절로 넣어도 되는지(없으면 무엇이든) }]. 창고는 여러 채일 수 있다.
function buildStore({ game, size, boxes }) {
  let held = null; // 한꺼번에 여러 번 셈하는 동안 기억해둔, 담는 곳들
  const all = (place) => (place === 'bag' ? [{ id: 'bag', things: game.bag, size: size(), near: true }] : (held || boxes()).filter(({ id }) => id === place));
  const open = (place) => all(place).filter(({ near }) => near);
  const sum = (list, count) => list.reduce((total, box) => total + count(box), 0);
  const [FILL, SPEND] = [['bag', 'load', 'trunk', 'hold', 'depot'], ['depot', 'hold', 'trunk', 'load', 'bag']]; // 채우는 차례와 쓰는 차례
  const roomIn = ({ things, size: many, takes }, id) => (!takes || takes(id) ? roomFor(things, many, id) : 0); // 저절로 더 넣을 수 있는 개수
  const fill = (id, n, place) => open(place).reduce((rest, box) => {
    const { things } = box;
    const put = Math.min(rest, roomIn(box, id));
    things[id] += put;
    return rest - put;
  }, n);
  const spend = (id, n, place) => open(place).reduce((rest, { things }) => {
    const use = Math.min(rest, things[id]);
    things[id] -= use;
    return rest - use;
  }, n);
  const store = {
    room: (place = 'bag') => sum(all(place), (box) => box.size),
    used: (place = 'bag') => sum(all(place), ({ things }) => cellsOf(things)),
    open: (place) => open(place).length > 0,
    have: (id) => (id === 'money' ? game.money : sum(FILL, (place) => sum(open(place), ({ things }) => things[id]))),
    // 그곳에 그 물건을 더 담을 수 있는 개수
    spare: (id, place) => sum(open(place), (box) => roomIn(box, id)),
    free: (id) => sum(FILL, (place) => store.spare(id, place)),
    // 재료를 쓰고 나면 그 물건 하나를 담을 자리가 나는지
    fits(id, needs) {
      const left = SPEND.flatMap(open).map((box) => ({ ...box, things: { ...box.things } }));
      Object.entries(needs).forEach(([item, n]) => left.reduce((rest, { things }) => {
        const use = Math.min(rest, things[item]);
        things[item] -= use;
        return rest - use;
      }, n));
      return left.some((box) => roomIn(box, id) > 0);
    },
    // 한꺼번에 받으면 다 담지 못하는 물건들. 물건끼리 빈칸을 나눠 쓰는 것까지 센다. skip: 곧 없어져서 담으면 안 되는 창고의 물건 칸
    spill(things, skip) {
      const left = FILL.flatMap(open).filter((box) => box.things !== skip).map((box) => ({ ...box, things: { ...box.things } }));
      return Object.entries(things).filter(([id, n]) => left.reduce((rest, box) => {
        const put = Math.min(rest, roomIn(box, id));
        box.things[id] += put;
        return rest - put;
      }, n) > 0).map(([id]) => id);
    },
    put: (id, n) => FILL.reduce((rest, place) => fill(id, rest, place), n),
    take(id, n) {
      if (id === 'money') game.money -= n;
      else SPEND.reduce((rest, place) => spend(id, rest, place), n);
    },
    // run을 하는 동안에는 둘레의 창고를 한 번만 찾는다. 물건을 여러 번 셀 때 감싼다.
    still(run) {
      if (held) return run();
      held = boxes();
      try {
        return run();
      } finally {
        held = null;
      }
    },
    // run을 하는 동안에는 길 까는 차가 꺼내 쓸 수 있는 먼 창고까지 넣어서 센다.
    road(run) {
      const before = held;
      held = boxes(true);
      try {
        return run();
      } finally {
        held = before;
      }
    },
    // 칸이 정해진 곳 하나에서 다른 하나로 옮긴다. from, to: { things, size }
    shift(id, n, from, to) {
      const many = Math.min(n, from.things[id], roomFor(to.things, to.size, id));
      from.things[id] -= many;
      to.things[id] += many;
    },
  };
  return store;
}

// 가방 말고 물건을 담는 곳. put: 넣는 단추의 글
const BOXES = {
  load: { name: '화물차 짐칸', put: '싣기' },
  trunk: { name: '헬리콥터 짐칸', put: '싣기' },
  hold: { name: '짐칸', put: '싣기' },
  depot: { name: '창고', put: '넣기' },
};
// 칸마다 무엇이 몇 개 있는지 [[물건, 개수], …]
const cellsIn = (things) => Object.entries(things).flatMap(([id, n]) => Array.from({ length: Math.ceil(n / STACK) }, (_, i) => [id, Math.min(n - i * STACK, STACK)]));

// 만들기 화면에서 위에 놓을수록 쉬운 것이다. 드는 재료의 값과 걸리는 달에, 먼저 있어야 하는 것들의 몫까지 더해서 잰다.
// HARD_PLAN: 설계도를 받으러 마을을 도와야 하는 수고. 먼 나라면 far
const HARD_PLAN = { near: 60, far: 300 };
const HARD_NATION = 400; // 한 나라의 의뢰를 모두 끝내는 수고
const HARD_CITY = [0, 0, 60, 300, 600, 900]; // 마을을 그만큼 키우는 수고(STAGES의 차례)
function hardOf(id) {
  const { needs, months, base, first, at, on, after, trucks, plan, city = 0, nations = 0 } = RECIPES[id];
  const cost = (stuff) => Object.entries(stuff).reduce((sum, [item, n]) => sum + n * (item === 'money' ? 1 : COUNTRIES[sourceOf(item)]?.cost || PRICES.worth[item] || PRICES.plain), 0);
  const steps = base ? GROWS[base.kind].slice(0, base.tier) : [];
  const ride = RIDES[id];
  const lower = ride && Object.keys(RIDES).find((other) => RIDES[other].path === ride.path && RIDES[other].rank === ride.rank - 1); // 바로 앞의 배
  const before = [base?.kind, first, at, on, after, lower, trucks && 'depot'].filter(Boolean);
  const learn = plan ? HARD_PLAN[COUNTRIES[plan].far ? 'far' : 'near'] : 0;
  return cost(needs) + months + learn + HARD_CITY[city] + HARD_NATION * nations + steps.reduce((sum, step) => sum + cost(step.needs) + step.months, 0) + before.reduce((sum, other) => sum + hardOf(other), 0);
}

// 허물거나 해체하면 돌려받는 재료. 절반이고 돈은 빠진다.
const halfOf = (needs) => Object.fromEntries(Object.entries(needs).filter(([id, n]) => id !== 'money' && n > 1).map(([id, n]) => [id, Math.floor(n / 2)]));

// 가방 화면. game: 지금 상태, store: 가방과 짐칸과 창고, locked(이름) → 아직 만들 수 없는 까닭, blocked(이름) → 지금 이 자리에서 만들 수 없는 까닭(없으면 ''),
// ride() → 지금 가진 배의 종류, has(이름) → 이미 가진 탈것이나 일터인지, opened() 열릴 때 할 일, progress(이름) → 설계도를 얼마나 모았는지, make(이름), lift() 깐 길 걷어내기, whyLift() → 걷어낼 수 없는 까닭(깐 길이 없으면 null), drop(물건, 개수, 어디서 { things }) 버리기, chest() → 지금 열어둔 창고나 짐칸 { name, put, things, size }(없으면 null), moved() 짐을 옮긴 다음 할 일, closed()
// 돌려주는 것: { refresh, toggle, open(묶음), close, enough(이름), affords(드는 재료) }
// eat(물건, 어디서 { things }): 하나 먹기, hides(이름) → 아직 보여주지 않을 것인지(배우지 않은 나라의 요리)
// scrap(이름): 가진 탈것을 해체하기, whyScrap(이름) → 해체할 수 없는 까닭(가지고 있지 않으면 null, 할 수 있으면 ''), spanOf(이름) → 여기서 만드는 데 걸리는 시간을 부르는 말
function buildPack({ game, store, locked, blocked, ride, has, opened, progress, make, lift, whyLift, scrap, whyScrap, drop, eat, hides, spanOf, chest, moved, closed }) {
  const find = (id) => document.getElementById(id);
  const pack = find('pack');
  const { used, have } = store;
  const affords = (needs) => Object.entries(needs).every(([item, n]) => have(item) >= n);
  const enough = (id) => affords(RECIPES[id].needs);
  const owned = (id) => Boolean(game.tools[id]);
  const replaced = (id) => Object.keys(RECIPES).some((other) => RECIPES[other].after === id && owned(other)); // 더 좋은 도구가 생겼는지
  const add = (list, html) => {
    const line = document.createElement('li');
    line.innerHTML = html;
    list.append(line);
    return line;
  };

  // 오른쪽 아래의 재료창. 위에는 재료, 아래에는 가진 도구
  const counts = Object.fromEntries(Object.entries(ITEMS).map(([id, { name, icon }]) => [id, add(find('items'), `${svgOf(icon)}<span>${name}</span> <b></b>`)]));
  const marks = Object.fromEntries(Object.keys(RECIPES).filter((id) => RECIPES[id].group === 'tool').map((id) => {
    const line = add(find('gears'), svgOf(RECIPES[id].icon));
    Object.assign(line, { title: RECIPES[id].name, role: 'img', ariaLabel: RECIPES[id].name });
    return [id, line];
  }));
  const meal = add(find('gears'), ''); // 지금 기운이 나는 음식
  Object.assign(meal, { className: 'meal', role: 'img' });
  find('sackGo').insertAdjacentHTML('afterbegin', svgOf(RECIPES.sack.icon));

  // 칸 하나에 물건 하나
  const grid = (list, many) => Array.from({ length: many }, () => add(list, '<button type="button"><i></i><b></b></button>').firstElementChild);
  // 가방 곁에 나란히 보여주는 것은 지금 열어둔 창고나 짐칸 하나뿐이다. 없으면 null
  let box = null;
  // 차고에서 짐을 옮길 때는 가방이 있던 자리에 화물차의 짐칸이 온다(box.from).
  const placeOf = (from) => (from !== 'bag' ? box : box?.from || { name: '가방', things: game.bag, size: store.room() });
  // 칸을 누르면 그 한 칸만 고르고, 막대로 개수를 정해서 옮기거나 버린다. from: 어디에 있는 것인지('bag', 'box'), at: 몇 번째 칸인지
  const picked = { item: '', from: 'bag', at: 0, many: 1 };
  // 고른 칸에 있는 개수. 옮기고 나서 그 칸이 비었으면 같은 물건의 마지막 칸이 대신 골라진다.
  function stock() {
    const place = picked.item && placeOf(picked.from);
    if (!place) return 0;
    const list = cellsIn(place.things);
    if (list[picked.at]?.[0] !== picked.item) picked.at = list.findLastIndex(([id]) => id === picked.item);
    return list[picked.at]?.[1] || 0;
  }
  const press = (from) => (event) => {
    const button = event.target.closest('button');
    const item = button?.dataset.item;
    if (!item) return;
    const at = [...event.currentTarget.children].indexOf(button.parentElement);
    const same = picked.item === item && picked.from === from && picked.at === at;
    // 옮길 데가 있으면 그 칸을 통째로, 버리는 것뿐이면 하나만 골라둔다.
    Object.assign(picked, { item: same ? '' : item, from, at, many: box ? STACK : 1 });
    refresh();
    button.scrollIntoView({ block: 'nearest' }); // 개수를 고르는 칸은 창 맨 아래에 붙어 있어서, 그 뒤에 가리면 올려준다.
  };
  const cells = grid(find('cells'), bagSize(() => true));
  const boxCells = [];
  find('cells').addEventListener('click', press('bag'));
  find('chestCells').addEventListener('click', press('box'));
  // 모두 옮기기
  const everything = (from, to) => () => {
    if (!box) return;
    Object.keys(ITEMS).forEach((item) => store.shift(item, Infinity, placeOf(from), placeOf(to)));
    moved();
  };
  find('chestIn').addEventListener('click', everything('bag', 'box'));
  find('chestOut').addEventListener('click', everything('box', 'bag'));
  // 고른 칸 옮기기. 다음 칸도 통째로 골라두니 이어서 누르면 한 칸씩 옮겨진다.
  const across = () => placeOf(picked.from === 'bag' ? 'box' : 'bag');
  find('carry').addEventListener('click', () => {
    if (!box) return;
    store.shift(picked.item, picked.many, placeOf(picked.from), across());
    picked.many = STACK;
    moved();
  });
  const choose = (many) => {
    picked.many = many;
    refresh();
  };
  const showAmount = buildAmount({ range: find('many'), less: find('less'), more: find('more'), text: find('manyText') }, choose);
  find('every').addEventListener('click', () => choose(stock()));
  find('toss').addEventListener('click', () => {
    const { item, many, from } = picked;
    picked.many = 1; // 두 번 눌러서 모두 버리는 일이 없게 되돌린다.
    drop(item, many, placeOf(from));
  });
  find('munch').addEventListener('click', () => eat(picked.item, placeOf(picked.from)));
  function showPick() {
    const all = stock();
    if (!all) picked.item = '';
    const { item, from } = picked;
    find('pick').hidden = tab !== 'bag' || !item;
    if (find('pick').hidden) return;
    picked.many = Math.min(Math.max(picked.many, 1), all);
    const { many } = picked;
    find('pickName').textContent = ITEMS[item].name;
    find('pickOf').textContent = `이 칸에 ${all}개`;
    showAmount(many, all);
    find('every').disabled = many === all;
    find('munch').hidden = !canEat(item);
    find('carry').hidden = !box;
    if (box) {
      const to = across();
      const movable = Math.min(many, roomFor(to.things, to.size, item));
      find('carry').disabled = !movable;
      find('carry').textContent = movable ? `${movable}개 ${from === 'bag' ? box.put : box.pull || '꺼내기'}` : `${to.name}${subjectOf(to.name)} 꽉 찼어요`;
    }
    find('toss').textContent = `${many}개 버리기`;
  }

  let sure = ''; // 해체하기를 한 번 누른 것. 한 번 더 눌러야 해체한다.
  // given: 만들지 않고 저절로 생기는 것. 명소와 함께 화면에 넣지 않는다.
  const shown = Object.keys(RECIPES).filter((id) => !RECIPES[id].given && (GROUPS[tabOf(id)] || RECIPES[id].group === 'food'));
  const hard = Object.fromEntries(shown.map((id) => [id, hardOf(id)]));
  const cards = Object.fromEntries(shown.sort((a, b) => hard[a] - hard[b]).map((id) => {
    const { group, name, effect, needs, takes, icon } = RECIPES[id];
    const card = add(find('recipes'), `
      <div class="face">${svgOf(icon)}</div>
      <div class="words"><h3>${name}${DISHES[id]?.from ? `<small>${DISHES[id].from}</small>` : ''}</h3><p>${effect}</p><p class="steps"></p>
        <p class="needs">${Object.keys(needs).map((item) => `<span data-need="${item}">${svgOf(iconOf(item))}<span></span></span>`).join('')}<span class="takes">${takes}</span></p>
      </div>
      <button type="button"></button>`);
    const button = card.querySelector('button');
    button.addEventListener('click', () => make(id));
    let undo = null; // 깔아두는 것은 걷어내기, 탈것은 해체하기
    if (RECIPES[id].lay || group === 'ride') {
      undo = document.createElement('button');
      Object.assign(undo, { type: 'button', className: 'undo' });
      undo.addEventListener('click', () => {
        if (RECIPES[id].lay) lift(RECIPES[id].lay);
        else if (sure === id) {
          sure = '';
          scrap(id);
        } else sure = id;
        refresh();
      });
      card.append(undo);
    }
    return [id, { card, button, undo, group }];
  }));

  // 도구, 집, 꾸미기를 나눠 보는 단추. 요리('food')는 단추가 없고 부엌에서 열 때만 나온다.
  let tab = 'tool';
  const tabs = Object.fromEntries(Object.entries(GROUPS).map(([group, name]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => {
      tab = group;
      sure = '';
      refresh();
      pack.scrollTop = 0;
    });
    find('tabs').append(button);
    return [group, button];
  }));

  function fill(list, stuff, from) {
    const things = cellsIn(stuff);
    list.forEach((cell, i) => {
      const [id, n] = things[i] || ['', 0];
      const [picture, number] = cell.children;
      cell.disabled = !id;
      cell.setAttribute('aria-label', id ? `${ITEMS[id].name} ${n}개 고르기` : '빈칸');
      cell.setAttribute('aria-pressed', String(Boolean(id) && picked.item === id && picked.from === from && picked.at === i));
      number.textContent = n || '';
      if (cell.dataset.item === id) return;
      cell.dataset.item = id;
      picture.innerHTML = id ? svgOf(ITEMS[id].icon) : '';
    });
  }
  // 낚시 수첩: 잡아본 것만 나온다.
  function showCaught() {
    const names = Object.keys(game.caught);
    find('caught').hidden = tab !== 'food' || !names.length;
    if (find('caught').hidden) return;
    find('caughtList').replaceChildren();
    names.forEach((name) => add(find('caughtList'), `${svgOf(ITEMS[BREEDS[name][0]].icon)}<span>${name}<small>${game.caught[name][1] || '이름 없는 바다'}</small></span><b>${game.caught[name][0]}cm</b>`));
  }
  // 열어둔 창고나 짐칸을 채워 보여준다.
  function showBox() {
    find('chest').hidden = tab !== 'bag' || !box;
    if (find('chest').hidden) return;
    const { name, put, pull = '꺼내기', things, size } = box;
    const mine = placeOf('bag');
    if (boxCells.length < size) boxCells.push(...grid(find('chestCells'), size - boxCells.length));
    find('chestName').textContent = name;
    find('chestRoom').textContent = `${cellsOf(things)}/${size}칸`;
    find('chestIn').textContent = `모두 ${put}`;
    find('chestOut').textContent = `모두 ${pull}`;
    find('chestIn').disabled = !Object.keys(ITEMS).some((item) => mine.things[item] && roomFor(things, size, item));
    find('chestOut').disabled = !Object.keys(ITEMS).some((item) => things[item] && roomFor(mine.things, mine.size, item));
    fill(boxCells, things, 'box');
    boxCells.forEach((cell, i) => { cell.parentElement.hidden = i >= size; });
  }
  const refresh = () => store.still(draw);
  function draw() {
    const [total, size] = [used(), store.room()];
    const full = total >= size;
    Object.entries(counts).forEach(([id, line]) => {
      line.querySelector('b').textContent = game.bag[id];
      line.classList.toggle('none', !game.bag[id]);
      line.hidden = !game.bag[id] && !['wood', 'stone', 'water'].includes(id);
    });
    Object.entries(marks).forEach(([id, line]) => { line.hidden = !owned(id) || replaced(id); });
    const eaten = game.meal?.id || '';
    meal.hidden = !eaten;
    if (eaten && meal.dataset.item !== eaten) Object.assign(meal, { innerHTML: svgOf(ITEMS[eaten].icon), title: `${ITEMS[eaten].name} 먹고 기운 나는 중`, ariaLabel: `${ITEMS[eaten].name} 먹고 기운 나는 중` });
    meal.dataset.item = eaten;
    find('room').innerHTML = `<span>가방 ${total}/${size}칸</span> ${moneyTag(game.money)}`;
    find('room').classList.toggle('full', full);
    find('sackRoom').textContent = `${total}/${size}`;
    find('sackGo').classList.toggle('full', full);
    find('sackGo').setAttribute('aria-label', `가방 ${size}칸 가운데 ${total}칸`);
    find('open').classList.toggle('ready', Object.keys(cards).some((id) => ['tool', 'ride', 'work'].includes(RECIPES[id].group) && enough(id) && !owned(id) && !locked(id) && !has(id)));
    if (pack.hidden) return;

    box = chest();
    const mine = placeOf('bag');
    find('packRoom').textContent = `${mine.name} ${cellsOf(mine.things)}/${mine.size}칸`;
    if (cells.length < mine.size) cells.push(...grid(find('cells'), mine.size - cells.length));
    find('cells').hidden = tab !== 'bag';
    find('tabs').hidden = tab === 'food';
    find('packTitle').firstChild.textContent = tab === 'food' ? '요리하기 ' : '만들기 ';
    showPick();
    showBox();
    showCaught();
    Object.entries(tabs).forEach(([group, button]) => button.setAttribute('aria-pressed', String(group === tab)));
    fill(cells, mine.things, 'bag');
    cells.forEach((cell, i) => { cell.parentElement.hidden = i >= mine.size; });
    Object.entries(cards).forEach(([id, { card }]) => {
      card.hidden = tabOf(id) !== tab || owned(id) || hides(id); // 만든 도구는 재료창 아래 줄에 있으니 여기서는 뺀다.
      if (card.hidden) return;
      if (RECIPES[id].lay) store.road(() => showCard(id, cards[id]));
      else showCard(id, cards[id]);
    });
    const none = tab === 'tool' && Object.values(cards).every(({ card }) => card.hidden);
    find('packNote').textContent = none ? '도구는 다 만들었어요. 이제 이걸로 무엇이든 해봐요' : TAB_WORDS[tab];
  }
  function showCard(id, { card, button, undo, group }) {
    Object.entries(RECIPES[id].needs).forEach(([item, n]) => {
      const need = card.querySelector(`[data-need="${item}"]`);
      need.lastElementChild.textContent = `${Math.min(have(item), n)}/${n}`;
      need.setAttribute('aria-label', `${nameOf(item)} ${n} 중 ${Math.min(have(item), n)}`);
      need.classList.toggle('short', have(item) < n);
    });
    card.querySelector('.steps').textContent = progress(id);
    card.querySelector('.takes').textContent = spanOf(id);
    const why = locked(id) || (!enough(id) && '재료가 모자라요') || blocked(id);
    button.disabled = Boolean(why);
    button.classList.toggle('main', !why);
    button.textContent = why || (RECIPES[id].lay && '깔기 시작') || (RECIPES[id].level && '산 고르기') || (['work', 'home', 'place', 'office', 'decor'].includes(group) && '자리 고르기') || (group === 'food' && '요리하기') || (has(id) ? '새로 만들기' : '만들기');
    button.setAttribute('aria-label', `${RECIPES[id].name}, ${button.textContent}`);
    if (!undo) return;
    const no = RECIPES[id].lay ? whyLift(RECIPES[id].lay) : whyScrap(id);
    const back = Object.entries(halfOf(RECIPES[id].needs)).map(([item, n]) => `${ITEMS[item].name} ${n}개`).join(', ');
    undo.hidden = no === null;
    undo.disabled = Boolean(no);
    undo.textContent = no || (RECIPES[id].lay && '걷어내기') || (sure !== id && '해체하기') || `한 번 더 누르면 해체해요${back && ` (${back} 돌려받기)`}`;
    undo.setAttribute('aria-label', `${RECIPES[id].name}, ${undo.textContent}`);
  }
  function close() {
    if (pack.hidden) return;
    pack.hidden = true;
    find('open').setAttribute('aria-expanded', 'false');
    closed();
  }
  function open(group) {
    opened();
    tab = group || (tab === 'food' ? 'tool' : tab);
    sure = '';
    pack.hidden = false;
    pack.scrollTop = 0;
    find('open').setAttribute('aria-expanded', 'true');
    refresh();
    find('packTitle').focus({ preventScroll: true });
  }
  function toggle() {
    if (pack.hidden) open();
    else close();
  }
  find('open').addEventListener('click', toggle);
  find('packClose').addEventListener('click', close);
  return { refresh, toggle, open, close, enough, affords };
}
