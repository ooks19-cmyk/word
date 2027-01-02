/*
 * player/player_data.js - Modular Player Card Database
 *
 * ⚠️ [중요 - 포지션 부여 가이드라인]
 * 향후 새로운 선수 카드 추가 시, position 속성에는 아래의 표준화된 9가지 값만 부여해야 합니다:
 * - 'ST' (스트라이커)
 * - 'LW', 'RW' (윙어 / W)
 * - 'AM' (공격형 미드필더 / AM)
 * - 'CM' (미드필더 / DM, AM 포함)
 * - 'CB' (중앙 수비수)
 * - 'LB', 'RB' (측면 수비수 / L&R Back)
 * - 'GK' (골키퍼)
 *
 * 그 외의 값은 포메이션 슬롯 배치 제한 시스템에 의해 배치 제한에 걸릴 수 있습니다.
 */

const CARDS_DATABASE = {
    "son_heung_min": {
        id: "son_heung_min",
        name: "손흥민",
        playerKey: "son_heung_min",
        recordName: "손흥민",
        rating: 89,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "LA FC",
        image: "player/손흥민.webp",
        rarity: "legend",
        description: "대한민국 축구 역사상 최고의 전설적인 공격수입니다. 탁월한 리더십과 훌륭한 인품, 그리고 그라운드 위에서 끝까지 최선을 다하는 헌신적인 태도로 동료 선수들과 온 국민의 열렬한 사랑과 성원을 받는 이 시대 최고의 축구 선수이자 아이콘입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 91,
            sho: 89,
            pas: 84,
            dri: 87,
            def: 42,
            phy: 72
        }
    },
    "lee_seung_woo_kr": {
        id: "lee_seung_woo_kr",
        name: "이승우",
        rating: 88,
        position: "AM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/이승우_kr.webp",
        rarity: "special",
        description: "가슴에 찬란한 태극 마크를 품고 대한민국의 붉은 함성을 이끄는 특급 공격형 미드필더 이승우입니다. 특유의 기동력과 지칠 줄 모르는 과감한 돌파력, 날카로운 킬패스와 번뜩이는 천재적인 슈팅 감각으로 조국의 승리를 이끄는 스페셜 플레이메이커입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 87,
            sho: 90,
            pas: 88,
            dri: 90,
            def: 60,
            phy: 68
        }
    },
    "yang_hyun_jun": {
        id: "yang_hyun_jun",
        name: "양현준",
        rating: 85,
        position: "RW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "CELTIC",
        image: "player/양현준.webp",
        rarity: "special",
        description: "폭발적인 스피드와 저돌적인 드리블 돌파력을 지닌 대한민국의 차세대 윙어 양현준입니다. 과감한 1대1 돌파와 날카로운 크로스로 경기장 측면을 지배하는 대한민국 국가대표팀의 미래이자 스페셜 공격수입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 88,
            sho: 82,
            pas: 79,
            dri: 86,
            def: 42,
            phy: 70
        }
    },
    "lee_kang_in": {
        id: "lee_kang_in",
        name: "이강인",
        playerKey: "lee_kang_in",
        recordName: "이강인",
        rating: 89,
        position: "AM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "PARIS SG",
        image: "player/이강인.webp",
        rarity: "legend",
        description: "세계 최고의 명문 구단 중 하나인 파리 생제르맹(PSG)에서 활약 중인 대한민국의 대표 미드필더입니다. 압도적인 탈압박과 전매특허인 왼발 정밀 크로스, 그리고 그라운드를 종횡무진하는 마술 같은 시야로 경기를 주도하는 월드클래스 천재 크랙입니다.",
        theme: {
            primary: "#0052b4",
            secondary: "#e30613",
            glow: "#ffd700"
        },
        stats: {
            pac: 85,
            sho: 90,
            pas: 92,
            dri: 92,
            def: 68,
            phy: 71
        }
    },
    "oberdan": {
        id: "oberdan",
        name: "오베르단",
        rating: 81,
        position: "CM",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "JEONBUK",
        image: "player/오베르단.webp",
        rarity: "normal",
        description: "엄청난 활동량과 강력한 수비력을 겸비한 전북 현대의 핵심 수비형 미드필더입니다. 중원 전체를 커버하는 넓은 수비 범위와 지치지 않는 체력으로 팀의 엔진 역할을 수행합니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#00ff87"
        },
        stats: {
            pac: 78,
            sho: 70,
            pas: 78,
            dri: 80,
            def: 81,
            phy: 82
        }
    },
    "song_bum_keun": {
        id: "song_bum_keun",
        name: "송범근",
        rating: 86,
        position: "GK",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/송범근.webp",
        rarity: "normal",
        description: "뛰어난 반사신경과 안정적인 공중볼 처리 능력을 갖춘 전북 현대의 주전 골키퍼입니다. 위기 상황마다 보여주는 눈부신 슈퍼 세이브와 침착한 경기 운영으로 최후방 수비라인의 든든한 버팀목입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00d2ff"
        },
        stats: {
            pac: 83,
            sho: 82,
            pas: 85,
            dri: 83,
            def: 88,
            phy: 86
        }
    },
    "compagno": {
        id: "compagno",
        name: "콤파뇨",
        rating: 87,
        position: "ST",
        nation: "Italy",
        nationFlag: "https://flagcdn.com/w40/it.png",
        club: "JEONBUK",
        image: "player/콤파뇨.webp",
        rarity: "special",
        description: "탁월한 피지컬과 높은 타점의 헤더를 자랑하는 전북 현대의 정통 타겟맨 스트라이커입니다. 박스 안에서의 압도적인 집중력과 찬스를 놓치지 않는 뛰어난 골 결정력으로 수비진에게 공포를 줍니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#008c45",
            glow: "#ffd700"
        },
        stats: {
            pac: 77,
            sho: 88,
            pas: 71,
            dri: 77,
            def: 42,
            phy: 90
        }
    },
    "tiago": {
        id: "tiago",
        name: "티아고",
        rating: 79,
        position: "ST",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "JEONBUK",
        image: "player/티아고.webp",
        rarity: "normal",
        description: "브라질 출신의 파워풀하고 돌파력이 뛰어난 전북 현대의 대형 공격수입니다. 탄탄한 피지컬을 활용한 포스트 플레이와 강력한 전방 압박, 묵직한 슈팅으로 매번 득점 기회를 노립니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#fec913",
            glow: "#ffd700"
        },
        stats: {
            pac: 76,
            sho: 79,
            pas: 63,
            dri: 74,
            def: 40,
            phy: 83
        }
    },
    "motta": {
        id: "motta",
        name: "모따",
        rating: 86,
        position: "ST",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "JEONBUK",
        image: "player/모따.webp",
        rarity: "special",
        description: "탁월한 고공 헤딩 능력과 압도적인 피지컬을 앞세워 페널티 박스를 지배하는 브라질 특급 타깃형 스트라이커입니다. 높은 타점의 위력적인 헤더와 브라질리언 특유의 유연한 연계 플레이, 반박자 빠른 슈팅 타이밍으로 상대 수비진을 무너뜨리는 최전방 해결사입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#fec913",
            glow: "#ffd700"
        },
        stats: {
            pac: 77,
            sho: 87,
            pas: 80,
            dri: 77,
            def: 55,
            phy: 92
        }
    },
    "kim_jin_gyu": {
        id: "kim_jin_gyu",
        name: "김진규",
        playerKey: "kim_jin_gyu",
        recordName: "김진규",
        rating: 79,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/김진규.webp",
        rarity: "normal",
        description: "넓은 시야와 날카로운 패스로 빌드업의 중심을 잡는 플레이메이커입니다. 영리한 위치 선정과 지능적인 압박 타이밍으로 전북 현대 중원의 연결고리 역할을 확실하게 수행합니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00d2ff"
        },
        stats: {
            pac: 74,
            sho: 72,
            pas: 80,
            dri: 78,
            def: 68,
            phy: 72
        }
    },
    "lee_yeong_jae": {
        id: "lee_yeong_jae",
        name: "이영재",
        rating: 79,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/이영재.webp",
        rarity: "normal",
        description: "마법 같은 왼발 킥력을 지닌 K리그 정상급 플레이메이커 미드필더입니다. 날카로운 세트피스 전담 키커이자, 한 번에 수비를 뚫어버리는 허를 찌르는 전진 패스가 매우 돋보입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#00ff87"
        },
        stats: {
            pac: 73,
            sho: 76,
            pas: 81,
            dri: 79,
            def: 60,
            phy: 68
        }
    },
    "kim_seung_sub": {
        id: "kim_seung_sub",
        name: "김승섭",
        rating: 84,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/김승섭.webp",
        rarity: "normal",
        description: "빠른 스피드와 지치지 않는 체력으로 측면을 돌파하는 헌신적인 윙어입니다. 넓은 활동 영역을 바탕으로 한 날카로운 컷백과 활발한 수비 가담으로 전술적 다양성을 늘려줍니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00d2ff"
        },
        stats: {
            pac: 86,
            sho: 84,
            pas: 77,
            dri: 84,
            def: 55,
            phy: 70
        }
    },
    "lee_dong_jun": {
        id: "lee_dong_jun",
        name: "이동준",
        rating: 78,
        position: "RW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/이동준.webp",
        rarity: "normal",
        description: "K리그에서 가장 폭발적인 순간 가속도를 자랑하는 스피드 스타 윙어입니다. 수비 뒷공간을 완전히 허무는 순간적인 배후 침투와 과감한 일대일 돌파가 전매특허입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#ff3366"
        },
        stats: {
            pac: 89,
            sho: 77,
            pas: 70,
            dri: 80,
            def: 35,
            phy: 60
        }
    },
    "kim_tae_hwan": {
        id: "kim_tae_hwan",
        name: "김태환",
        rating: 78,
        position: "RB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/김태환.webp",
        rarity: "normal",
        description: "전북 현대의 우측 측면을 책임지는 베테랑 풀백 김태환입니다. '치타'라는 별명에 걸맞은 폭발적인 스피드와 투지 넘치는 대인 수비, 그리고 저돌적인 오버래핑으로 팀의 측면에 단단함과 활력을 불어넣는 든든한 수비수입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ff3366",
            glow: "#ff3366"
        },
        stats: {
            pac: 85,
            sho: 60,
            pas: 73,
            dri: 72,
            def: 76,
            phy: 79
        }
    },
    "gamboa": {
        id: "gamboa",
        name: "감보아",
        rating: 85,
        position: "CM",
        nation: "Portugal",
        nationFlag: "https://flagcdn.com/w40/pt.png",
        club: "JEONBUK",
        image: "player/감보아.webp",
        rarity: "special",
        description: "포르투갈 출신의 탄탄한 기본기와 압도적인 경기 조율 능력을 자랑하는 전북 현대의 스페셜 중앙 미드필더입니다. 중원에서 침착한 볼 소유와 넓은 시야의 날카로운 킬패스(PAS 85), 단단한 대인 수비력으로 공수 밸런스를 완벽히 지휘하는 마에스트로입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#00ff87"
        },
        stats: {
            pac: 78,
            sho: 71,
            pas: 85,
            dri: 84,
            def: 88,
            phy: 80
        }
    },
    "kim_young_bin": {
        id: "kim_young_bin",
        name: "김영빈",
        rating: 77,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/김영빈.webp",
        rarity: "normal",
        description: "강력한 대인 방어 능력과 뛰어난 제공권 경합 능력을 자랑하는 중앙 수비수입니다. 안정적인 수비 위치 선정과 탁월한 투지로 전북 현대 최후방 수비진의 중심을 굳건하게 책임집니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#e2e8f0"
        },
        stats: {
            pac: 68,
            sho: 40,
            pas: 62,
            dri: 60,
            def: 79,
            phy: 78
        }
    },
    "kang_sang_yoon": {
        id: "kang_sang_yoon",
        name: "강상윤",
        rating: 84,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/강상윤.webp",
        rarity: "special",
        description: "넘치는 에너지와 적극적인 활동량을 바탕으로 넓은 중원을 누비는 유망주 미드필더입니다. 뛰어난 기동력과 지치지 않는 체력으로 공수 양면에서 헌신적인 엔진 역할을 수행합니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#00ff87"
        },
        stats: {
            pac: 83,
            sho: 76,
            pas: 86,
            dri: 88,
            def: 78,
            phy: 76
        }
    },
    "kim_tae_hyeon": {
        id: "kim_tae_hyeon",
        name: "김태현",
        rating: 76,
        position: "RB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/김태현.webp",
        rarity: "normal",
        description: "공수 밸런스가 뛰어나고 탄탄한 수비력을 가진 안정감 넘치는 우측 풀백입니다. 다부진 체격 조건을 앞세운 적극적인 수비 가담과 오버래핑 기동성으로 측면에 단단함을 보탭니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00d2ff"
        },
        stats: {
            pac: 77,
            sho: 58,
            pas: 70,
            dri: 71,
            def: 74,
            phy: 75
        }
    },
    "maeng_seong_ung": {
        id: "maeng_seong_ung",
        name: "맹성웅",
        rating: 76,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/맹성웅.webp",
        rarity: "normal",
        description: "침착한 포지셔닝과 깔끔한 대인 태클로 상대 공격을 차단하는 든든한 홀딩 미드필더입니다. 수비 지능이 매우 우수하여 팀 포백 라인을 앞선에서 보호하는 든든한 1차 저지선입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00d2ff"
        },
        stats: {
            pac: 70,
            sho: 60,
            pas: 75,
            dri: 72,
            def: 80,
            phy: 73
        }
    },
    "cho_wi_je": {
        id: "cho_wi_je",
        name: "조위제",
        rating: 83,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/조위제.webp",
        rarity: "special",
        description: "압도적인 하드웨어와 빠른 복귀 속도를 지닌 차세대 유망주 대형 센터백입니다. 적극적이고 타이트한 대인 마크와 과감한 공중 경합으로 수비 라인에 피지컬을 더해 줍니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00ff87"
        },
        stats: {
            pac: 83,
            sho: 50,
            pas: 79,
            dri: 75,
            def: 83,
            phy: 79
        }
    },
    "choi_woo_jin": {
        id: "choi_woo_jin",
        name: "최우진",
        rating: 74,
        position: "LB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/최우진.webp",
        rarity: "normal",
        description: "뛰어난 순간 돌파력과 날카로운 크로스 능력을 지닌 다이내믹한 좌측 풀백입니다. 공간을 파고드는 폭발적인 오버래핑 훈련이 매우 뛰어나며 공수 모두 기여도가 높은 유망주입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00ff87"
        },
        stats: {
            pac: 80,
            sho: 62,
            pas: 71,
            dri: 73,
            def: 70,
            phy: 66
        }
    },
    "lee_ju_hyeon": {
        id: "lee_ju_hyeon",
        name: "이주현",
        rating: 77,
        position: "GK",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/이주현.webp",
        rarity: "normal",
        description: "안정적인 방어 위치 선정과 놀라운 반사 신경을 보유한 유망주 수문장입니다. 공중볼 낙하지점 판단이 예리하며 골문 구석으로 날아오는 까다로운 슈팅도 과감히 잘 캐칭합니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#94a3b8"
        },
        stats: {
            pac: 70,
            sho: 68,
            pas: 65,
            dri: 77,
            def: 77,
            phy: 68
        }
    },
    "jeon_jin_woo": {
        id: "jeon_jin_woo",
        name: "전진우",
        rating: 80,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/전진우.webp",
        rarity: "normal",
        description: "폭발적인 가속도와 유려한 개인 드리블 기술을 장착한 전북 현대의 다재다능한 공격수입니다. 상대 측면을 허물고 안쪽으로 꺾어 들어오는 과감한 침투와 위협적인 연계 플레이에 강점이 있습니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00d2ff"
        },
        stats: {
            pac: 86,
            sho: 80,
            pas: 72,
            dri: 81,
            def: 38,
            phy: 62
        }
    },
    "park_ji_soo": {
        id: "park_ji_soo",
        name: "박지수",
        rating: 81,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/박지수.webp",
        rarity: "normal",
        description: "대한민국 축구 국가대표팀 출신의 피지컬이 압도적인 철벽 센터백입니다. 빠른 발을 활용한 커버 플레이와 탁월한 대인 방어 능력, 그리고 제공권 장악으로 팀의 최후방을 든든하게 지켜줍니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00ff87"
        },
        stats: {
            pac: 75,
            sho: 48,
            pas: 68,
            dri: 67,
            def: 82,
            phy: 83
        }
    },
    "jo_hyeon_woo": {
        id: "jo_hyeon_woo",
        name: "조현우",
        rating: 87,
        position: "GK",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "ULSAN HD",
        image: "player/조현우.webp",
        rarity: "legend",
        description: "대한민국의 독보적인 넘버원 거미손 골키퍼입니다. 2018 러시아 월드컵 독일전의 신화를 쓴 주역으로, 믿기지 않는 동물적인 반사신경과 눈부신 공중볼 커버, 그리고 1대1 상황에서의 탁월한 선방 능력으로 골문을 완벽히 통제합니다.",
        theme: {
            primary: "#002d62",
            secondary: "#fec913",
            glow: "#ffd700"
        },
        stats: {
            pac: 85,
            sho: 83,
            pas: 75,
            dri: 85,
            def: 90,
            phy: 82
        }
    },
    "park_ji_sung": {
        id: "park_ji_sung",
        name: "박지성",
        rating: 89,
        position: "AM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "MANCHESTER UTD",
        image: "player/박지성.webp",
        rarity: "legend",
        description: "대한민국 축구 역사상 가장 위대한 전설적인 멀티 미드필더이자 맨체스터 유나이티드에서 활약했던 영원한 캡틴입니다.",
        theme: {
            primary: "#da291c",
            secondary: "#fbe122",
            glow: "#ffd700"
        },
        stats: {
            pac: 91,
            sho: 88,
            pas: 89,
            dri: 90,
            def: 85,
            phy: 82
        }
    },
    "lee_dong_gook": {
        id: "lee_dong_gook",
        name: "이동국",
        playerKey: "lee_dong_gook",
        recordName: "이동국",
        rating: 82,
        position: "ST",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/이동국.webp",
        rarity: "normal",
        description: "전북 현대의 불멸의 영웅이자 K리그 역대 최고의 스트라이커,",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#ffd700"
        },
        stats: {
            pac: 78,
            sho: 84,
            pas: 72,
            dri: 76,
            def: 38,
            phy: 81
        }
    },
    "choi_chol_soon": {
        id: "choi_chol_soon",
        name: "최철순",
        rating: 85,
        position: "RB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/최철순.webp",
        rarity: "special",
        description: "전북 현대 왕조의 굳건한 기둥이자 팬들의 무한한 사랑을 받는",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#ffd700"
        },
        stats: {
            pac: 85,
            sho: 55,
            pas: 80,
            dri: 75,
            def: 87,
            phy: 82
        }
    },
    "park_jin_seob": {
        id: "park_jin_seob",
        name: "박진섭",
        rating: 89,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/박진섭.webp",
        rarity: "special",
        description: "전북 현대의 핵심 수비형 미드필더이자 멀티 수비수 박진섭입니다. 지능적인 수비 위치 선정과 뛰어난 공중볼 장악력으로 빌드업의 핵심 역할을 수행하며 팀의 든든한 버팀목이 되어 줍니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00ff87"
        },
        stats: {
            pac: 84,
            sho: 70,
            pas: 82,
            dri: 79,
            def: 89,
            phy: 90
        }
    },
    "hong_jeong_ho": {
        id: "hong_jeong_ho",
        name: "홍정호",
        rating: 82,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/홍정호.webp",
        rarity: "normal",
        description: "전북 현대의 든든한 베테랑 중앙 수비수이자 전설적인 리더 홍정호입니다. 탁월한 수비 리딩 능력과 강력한 대인 마크, 침착한 빌드업으로 최후방의 철벽 방어막을 지휘합니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#00ff87"
        },
        stats: {
            pac: 74,
            sho: 58,
            pas: 76,
            dri: 72,
            def: 83,
            phy: 81
        }
    },
    "ki_sung_yueng": {
        id: "ki_sung_yueng",
        name: "기성용",
        playerKey: "ki_sung_yueng",
        recordName: "기성용",
        rating: 87,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/기성용.webp",
        rarity: "legend",
        description: "대한민국 축구 역사상 최고의 딥라잉 플레이메이커이자 대표팀의 중원을 지휘했던 영원한 코어 미드필더 기성용입니다. 넓은 시야와 컴퓨터 같은 대지를 가르는 롱패스, 자로 잰 듯한 프리킥 킥력과 탁월한 키핑 능력으로 경기 조율의 마법을 부리는 전설적인 미드필더입니다.",
        theme: {
            primary: "#e60012",
            secondary: "#000000",
            glow: "#ffd700"
        },
        stats: {
            pac: 74,
            sho: 81,
            pas: 92,
            dri: 84,
            def: 76,
            phy: 82
        }
    },
    "kim_min_jae": {
        id: "kim_min_jae",
        name: "김민재",
        rating: 88,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "BAYERN MUNICH",
        image: "player/김민재.webp",
        rarity: "legend",
        description: "압도적인 피지컬과 빠른 주력, 탁월한 대인 마크 능력으로 유럽 무대를 정복한 대한민국의 월드클래스 센터백 '괴물' 김민재입니다. 이탈리아 세리에 A 최우수 수비수 수상에 이어 독일 명문 바이에른 뮌헨에서 최강의 철벽 수비를 지휘하는 불멸의 전설입니다.",
        theme: {
            primary: "#dc052d",
            secondary: "#ffffff",
            glow: "#ffd700"
        },
        stats: {
            pac: 87,
            sho: 57,
            pas: 80,
            dri: 72,
            def: 88,
            phy: 87
        }
    },
    "lee_jae_sung": {
        id: "lee_jae_sung",
        name: "이재성",
        playerKey: "lee_jae_sung",
        recordName: "이재성",
        rating: 85,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/이재성.webp",
        rarity: "special",
        description: "독보적인 활동량과 영리한 축구 지능을 겸비한 국가대표 미드필더입니다. 영리한 오프더볼 움직임과 날카로운 패싱력, 전방 압박 능력을 바탕으로 공수 양면에서 중원의 핵심 활력소 역할을 수행합니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#ffffff",
            glow: "#ff2a55"
        },
        stats: {
            pac: 82,
            sho: 78,
            pas: 86,
            dri: 84,
            def: 72,
            phy: 76
        }
    },
    "cho_gue_sung": {
        id: "cho_gue_sung",
        name: "조규성",
        rating: 87,
        position: "ST",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/조규성.webp",
        rarity: "special",
        description: "조각 같은 비주얼과 압도적인 피지컬로 그라운드를 누비는 대한민국 국가대표 스트라이커 조규성입니다. 공중볼 타점 경합과 강력한 슈팅력, 헌신적인 전방 압박으로 매 경기 상대 골문을 직접 위협하는 해결사입니다.",
        theme: {
            primary: "#000000",
            secondary: "#da1a32",
            glow: "#ff2a55"
        },
        stats: {
            pac: 83,
            sho: 89,
            pas: 75,
            dri: 79,
            def: 45,
            phy: 89
        }
    },
    "jens_castrop": {
        id: "jens_castrop",
        name: "옌스",
        rating: 88,
        position: "RB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/옌스.webp",
        rarity: "special",
        description: "독일 무대에서 다져진 피지컬과 왕성한 활동량으로 대한민국 국가대표팀의 측면과 중원에 에너지를 불어넣는 신성 옌스 카스트로프입니다. 높은 전술적 이해도와 공수 양면에서의 헌신적인 플레이가 돋보입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 87,
            sho: 75,
            pas: 85,
            dri: 87,
            def: 84,
            phy: 83
        }
    },
    "lee_dong_gyeong": {
        id: "lee_dong_gyeong",
        name: "이동경",
        rating: 86,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/이동경.webp",
        rarity: "special",
        description: "왼발의 마술사라 불리며 창의적인 패스와 전매특허인 강력하고 정교한 중거리 슈팅을 장착한 특급 공격형 미드필더 이동경입니다. 순간적인 배후 침투와 위협적인 플레이메이킹으로 경기의 흐름을 단숨에 바꾸어 놓습니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#ffffff",
            glow: "#ff2a55"
        },
        stats: {
            pac: 83,
            sho: 86,
            pas: 87,
            dri: 85,
            def: 70,
            phy: 73
        }
    },
    "jeon_byung_kwan": {
        id: "jeon_byung_kwan",
        name: "전병관",
        rating: 83,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/전병관.webp",
        rarity: "normal",
        description: "빠른 순간 가속도와 날카로운 드리블로 측면 돌파를 즐기는 전북 현대의 영건 전병관입니다. 왕성한 활동량과 과감한 슈팅으로 매번 상대 골문을 위협하는 에너지 넘치는 공격수입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00d2ff"
        },
        stats: {
            pac: 86,
            sho: 80,
            pas: 76,
            dri: 83,
            def: 43,
            phy: 70
        }
    },
    "hwang_in_beom": {
        id: "hwang_in_beom",
        name: "황인범",
        playerKey: "hwang_in_beom",
        recordName: "황인범",
        rating: 86,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/황인범.webp",
        rarity: "special",
        description: "대한민국 축구 국가대표팀의 든든한 사령탑이자 중원의 마에스트로 황인범입니다. 지치지 않는 왕성한 활동량과 컴퓨터 같은 전진 패스, 그리고 넓은 시야와 지능적인 빌드업으로 대표팀 공수의 핵심 조율사 역할을 수행합니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 80,
            sho: 78,
            pas: 90,
            dri: 89,
            def: 75,
            phy: 79
        }
    },
    "oh_hyeon_gyu": {
        id: "oh_hyeon_gyu",
        name: "오현규",
        rating: 83,
        position: "ST",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/오현규.webp",
        rarity: "special",
        description: "강인한 피지컬과 폭발적인 슈팅력, 그리고 끈질긴 전방 압박 능력을 겸비한 대한민국 국가대표 공격수 오현규입니다. 문전에서의 침착함과 적극적인 돌파로 언제든 득점을 터뜨릴 수 있는 해결사입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 84,
            sho: 85,
            pas: 70,
            dri: 77,
            def: 37,
            phy: 85
        }
    },
    "lee_gi_hyeok": {
        id: "lee_gi_hyeok",
        name: "이기혁",
        rating: 83,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "GANGWON",
        image: "player/이기혁.webp",
        rarity: "special",
        description: "중앙 수비수와 측면 수비수, 미드필더까지 소화할 수 있는 다재다능한 멀티 플레이어 이기혁입니다. 안정적인 수비 능력과 뛰어난 패스 능력을 바탕으로 후방 빌드업에서 핵심적인 역할을 수행합니다.",
        theme: {
            primary: "#e65c00",
            secondary: "#ffffff",
            glow: "#ff9933"
        },
        stats: {
            pac: 78,
            sho: 65,
            pas: 85,
            dri: 78,
            def: 82,
            phy: 80
        }
    },
    "lee_su_bin": {
        id: "lee_su_bin",
        name: "이수빈",
        rating: 82,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/이수빈.webp",
        rarity: "normal",
        description: "부드러운 볼 제어 능력과 넓은 시야, 그리고 안정적인 패스 공급으로 팀의 빌드업을 조율하는 전북 현대의 미드필더 이수빈입니다. 적극적인 공수 조율과 조용한 헌신으로 중원에 안정감을 불어넣습니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00ff87"
        },
        stats: {
            pac: 80,
            sho: 70,
            pas: 83,
            dri: 80,
            def: 80,
            phy: 78
        }
    },
    "hwang_hee_chan": {
        id: "hwang_hee_chan",
        name: "황희찬",
        rating: 88,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/황희찬.webp",
        rarity: "special",
        description: "우직한 돌파와 강인한 피지컬로 상대를 압도하며 '코리안 가이'라는 별명으로 프리미어리그를 폭격하는 국가대표 윙어 황희찬입니다. 폭발적인 가속도와 저돌적인 문전 침투로 득점을 노립니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 90,
            sho: 87,
            pas: 78,
            dri: 88,
            def: 52,
            phy: 82
        }
    },
    "song_min_kyu": {
        id: "song_min_kyu",
        name: "송민규",
        rating: 88,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/송민규.webp",
        rarity: "special",
        description: "뛰어난 볼 키핑 능력과 측면에서의 저돌적인 온더볼 플레이로 찬스를 창출하는 전북 현대의 핵심 공격수입니다. 탄탄한 피지컬을 바탕으로 등지는 플레이와 지능적인 연계에 강점이 있습니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffffff",
            glow: "#00ff87"
        },
        stats: {
            pac: 85,
            sho: 87,
            pas: 80,
            dri: 91,
            def: 60,
            phy: 79
        }
    },
    "lingard": {
        id: "lingard",
        name: "린가드",
        rating: 88,
        position: "LW",
        nation: "England",
        nationFlag: "https://flagcdn.com/w40/gb-eng.png",
        club: "FC SEOUL",
        image: "player/린가드.webp",
        rarity: "special",
        description: "잉글랜드 국가대표와 맨체스터 유나이티드 출신의 월드스타로, FC 서울의 측면 공격 핵심 윙어입니다. 뛰어난 오프더볼 움직임과 창의적인 연계 플레이, 그리고 저돌적인 측면 돌파로 공격진에 활력을 불어넣습니다.",
        theme: {
            primary: "#e50012",
            secondary: "#000000",
            glow: "#ffd700"
        },
        stats: {
            pac: 83,
            sho: 88,
            pas: 85,
            dri: 89,
            def: 52,
            phy: 75
        }
    },
    "cesinha": {
        id: "cesinha",
        name: "세징야",
        rating: 85,
        position: "AM",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "DAEGU FC",
        image: "player/세징야.webp",
        rarity: "special",
        description: "대구 FC의 살아있는 전설이자 K리그 최고의 공격형 미드필더 세징야입니다. 압도적인 테크닉과 강력한 중거리 슛, 그리고 예리한 플레이메이킹 능력을 겸비했습니다.",
        theme: {
            primary: "#00d2fc",
            secondary: "#1e3a8a",
            glow: "#00d2fc"
        },
        stats: {
            pac: 83,
            sho: 86,
            pas: 85,
            dri: 86,
            def: 42,
            phy: 75
        }
    },
    "mugosa": {
        id: "mugosa",
        name: "무고사",
        rating: 83,
        position: "ST",
        nation: "Montenegro",
        nationFlag: "https://flagcdn.com/w40/me.png",
        club: "INCHEON UTD",
        image: "player/무고사.webp",
        rarity: "normal",
        description: "인천 유나이티드의 상징이자 K리그 최고의 스트라이커 무고사입니다. 탁월한 골 결정력과 높은 문전 집중력으로 어떠한 위치에서도 득점을 만들어내는 해결사입니다.",
        theme: {
            primary: "#0020c2",
            secondary: "#000000",
            glow: "#0055ff"
        },
        stats: {
            pac: 78,
            sho: 87,
            pas: 71,
            dri: 79,
            def: 36,
            phy: 81
        }
    },
    "lee_dong_gook_99": {
        id: "lee_dong_gook_99",
        name: "이동국99",
        playerKey: "lee_dong_gook",
        recordName: "이동국",
        rating: 86,
        position: "ST",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "POHANG",
        image: "player/이동국99.webp",
        rarity: "special",
        description: "1999년 K리그를 뒤흔든 '라이온 킹' 이동국의 파릇파릇한 젊은 시절 카드입니다. 리그 신인왕과 득점왕을 노리던 폭발적인 피지컬과 예리한 돌파력, 그리고 전매특허인 강력한 발리슛을 구사한 특급 공격수입니다.",
        theme: {
            primary: "#e60012",
            secondary: "#000000",
            glow: "#ff2a55"
        },
        stats: {
            pac: 87,
            sho: 88,
            pas: 81,
            dri: 72,
            def: 35,
            phy: 83
        }
    },
    "kim_seung_gyu": {
        id: "kim_seung_gyu",
        name: "김승규",
        playerKey: "kim_seung_gyu",
        recordName: "김승규",
        rating: 87,
        position: "GK",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/김승규.webp",
        rarity: "special",
        description: "대한민국 축구 국가대표팀의 베테랑 수문장이자 빌드업 축구의 핵심 골키퍼 김승규입니다. 뛰어난 반사신경과 안정적인 선방력은 물론, 정확한 패싱 능력을 바탕으로 후방 빌드업 전술을 주도하는 든든한 골키퍼입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 87,
            sho: 84,
            pas: 87,
            dri: 87,
            def: 89,
            phy: 85
        }
    },
    "lee_han_beom": {
        id: "lee_han_beom",
        name: "이한범",
        rating: 83,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/이한범.webp",
        rarity: "special",
        description: "대한민국 수비의 미래를 짊어진 대형 센터백 이한범입니다. 압도적인 피지컬을 활용한 공중볼 장악과 타이트한 대인 마크가 돋보이며, 안정적인 패스 능력과 경기 리딩 능력까지 갖춘 육각형 수비수입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 79,
            sho: 50,
            pas: 75,
            dri: 72,
            def: 83,
            phy: 82
        }
    },
    "seol_young_woo": {
        id: "seol_young_woo",
        name: "설영우",
        rating: 83,
        position: "RB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/설영우.webp",
        rarity: "special",
        description: "대한민국 축구 국가대표팀의 핵심 풀백 설영우입니다. 지치지 않는 기동력과 안정적인 수비력은 물론, 날카로운 오버래핑과 정교한 크로스로 측면 공격에 큰 힘을 보태는 현대적인 측면 수비수입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 84,
            sho: 63,
            pas: 78,
            dri: 80,
            def: 82,
            phy: 80
        }
    },
    "paik_seung_ho": {
        id: "paik_seung_ho",
        name: "백승호",
        rating: 84,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/백승호.webp",
        rarity: "special",
        description: "바르셀로나 유스 출신의 뛰어난 테크닉과 자로 잰 듯한 킥력을 장착한 미드필더 백승호입니다. 넓은 시야와 침착한 경기 조율력, 그리고 상대 골문을 직접 노리는 날카로운 중거리 슈팅 능력을 지니고 있습니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 80,
            sho: 79,
            pas: 84,
            dri: 84,
            def: 75,
            phy: 78
        }
    },
    "lee_tae_seok": {
        id: "lee_tae_seok",
        name: "이태석",
        rating: 84,
        position: "LB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/이태석.webp",
        rarity: "special",
        description: "대한민국 국가대표팀(KOREA)의 좌측 측면을 든든하게 책임지는 지칠 줄 모르는 기동력의 윙백입니다. 빠른 오버랩핑과 날카로운 크로스, 영리한 수비 포지셔닝으로 공수 양면에서 맹활약하는 스페셜 풀백입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#00ff87"
        },
        stats: {
            pac: 85,
            sho: 68,
            pas: 78,
            dri: 81,
            def: 80,
            phy: 78
        }
    },
    "ahn_jung_hwan": {
        id: "ahn_jung_hwan",
        name: "안정환",
        rating: 89,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/안정환.webp",
        rarity: "legend",
        description: "대한민국 축구 역사상 최고의 판타지스타이자 테크니션입니다. 2002년 한일 월드컵의 영웅으로 이탈리아전 결승 골을 비롯한 결정적인 경기마다 해결사 역할을 톡톡히 해냈으며, 감각적인 드리블과 우아한 볼 터치, 그리고 폭발적인 슈팅력으로 전 세계를 놀라게 한 레전드 윙어입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 86,
            sho: 91,
            pas: 84,
            dri: 90,
            def: 35,
            phy: 75
        }
    },
    "lionel_messi": {
        id: "lionel_messi",
        name: "리오넬 메시",
        playerKey: "lionel_messi",
        recordName: "리오넬 메시",
        rating: 93,
        position: "RW",
        nation: "Argentina",
        nationFlag: "https://flagcdn.com/w40/ar.png",
        club: "INTER MIAMI",
        image: "player/메시.webp",
        rarity: "worldclass",
        description: "축구 역사상 가장 위대한 선수(G.O.A.T)로 꼽히는 리오넬 메시입니다. 신의 경지에 다다른 플레이메이킹, 경이로운 볼 컨트롤, 그리고 상대 수비를 완전히 무력화시키는 압도적인 시야와 득점력을 지닌 축구계의 살아있는 신화이자 월드클래스 거장입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 86,
            sho: 91,
            pas: 92,
            dri: 94,
            def: 40,
            phy: 70
        }
    },
    "kim_moon_hwan": {
        id: "kim_moon_hwan",
        name: "김문환",
        rating: 83,
        position: "RB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/김문환.webp",
        rarity: "special",
        description: "대한민국 축구 국가대표팀의 지치지 않는 우측 풀백 김문환입니다. 왕성한 활동량을 바탕으로 한 헌신적인 수비와 폭발적인 오버래핑, 그리고 전방으로 공급하는 위협적인 얼리 크로스에 강점이 있는 스페셜 측면 수비수입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 85,
            sho: 62,
            pas: 77,
            dri: 79,
            def: 81,
            phy: 78
        }
    },
    "yang_min_hyuk": {
        id: "yang_min_hyuk",
        name: "양민혁",
        rating: 84,
        position: "RW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/양민혁.webp",
        rarity: "special",
        description: "대한민국 축구의 초신성이자 폭발적인 스피드와 저돌적인 드리블을 갖춘 공격수 양민혁입니다. 나이답지 않은 침착한 결정력과 예측 불가능한 돌파력으로 상대 측면 수비를 허무는 특급 윙어입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 88,
            sho: 80,
            pas: 78,
            dri: 84,
            def: 38,
            phy: 68
        }
    },
    "lee_myung_jae": {
        id: "lee_myung_jae",
        name: "이명재",
        rating: 83,
        position: "LB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/이명재.webp",
        rarity: "special",
        description: "대한민국 축구 국가대표팀과 울산 HD의 날카로운 킥력을 장착한 좌측 풀백 이명재입니다. 안정적인 수비 위치 선정과 상대 측면을 허무는 정교한 궤적의 크로스로 공수 양면에서 맹활약하는 스페셜 풀백입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 82,
            sho: 64,
            pas: 81,
            dri: 77,
            def: 82,
            phy: 79
        }
    },
    "cristiano_ronaldo": {
        id: "cristiano_ronaldo",
        name: "크리스티아누 호날두",
        rating: 90,
        position: "LW",
        nation: "Portugal",
        nationFlag: "https://flagcdn.com/w40/pt.png",
        club: "AL NASSR",
        image: "player2/호날두.webp",
        rarity: "legend",
        description: "축구 역사상 가장 위대한 득점 기계이자 철저한 자기관리의 상징인 크리스티아누 호날두입니다. 압도적인 피지컬, 폭발적인 점프력을 활용한 높은 타점의 헤더, 그리고 양발과 머리를 가리지 않는 무결점 골 결정력으로 축구 역사에 수많은 대기록을 수립한 전설적인 윙어입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 90,
            sho: 89,
            pas: 82,
            dri: 88,
            def: 35,
            phy: 78
        }
    },
    "byeon_jun_su": {
        id: "byeon_jun_su",
        name: "변준수",
        rating: 84,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/변준수.webp",
        rarity: "special",
        description: "대한민국 축구 국가대표팀의 미래를 짊어질 차세대 대형 센터백 변준수입니다. 압도적인 피지컬을 활용한 제공권 장악력, 안정적인 대인 방어 능력, 그리고 빌드업의 시발점이 되는 정교한 패스 능력을 갖춘 스페셜 중앙 수비수입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 78,
            sho: 45,
            pas: 72,
            dri: 70,
            def: 85,
            phy: 84
        }
    },
    "kaoru_mitoma": {
        id: "kaoru_mitoma",
        name: "미토마",
        playerKey: "kaoru_mitoma",
        recordName: "미토마",
        rating: 85,
        position: "LW",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "BRIGHTON",
        image: "player2/미토마.webp",
        rarity: "special",
        description: "독보적인 아웃프런트 킥과 정밀한 드리블 돌파로 잉글랜드 프리미어리그를 매료시킨 일본의 윙어 미토마입니다. 상대를 얼어붙게 만드는 타이밍을 뺏는 특유의 잔발 드리블과 날카로운 크로스로 브라이튼의 측면 공격을 지휘하는 스페셜 윙어입니다.",
        theme: {
            primary: "#0057b8",
            secondary: "#ffffff",
            glow: "#00d2ff"
        },
        stats: {
            pac: 88,
            sho: 78,
            pas: 80,
            dri: 90,
            def: 42,
            phy: 68
        }
    },
    "wataru_endo": {
        id: "wataru_endo",
        name: "엔도 와타루",
        rating: 90,
        position: "CB",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "LIVERPOOL",
        image: "player2/엔도와타루.webp",
        rarity: "special",
        description: "명가 리버풀 FC의 든든한 중원 방패이자 뛰어난 수비 지능을 보유한 일본의 미드필더 엔도 와타루입니다. 왕성한 활동량, 안정적인 세컨볼 획득 능력, 그리고 포백 보호 능력을 바탕으로 공수 밸런스를 조율하는 스페셜 미드필더입니다.",
        theme: {
            primary: "#c8102e",
            secondary: "#ffffff",
            glow: "#ff3e6c"
        },
        stats: {
            pac: 78,
            sho: 73,
            pas: 85,
            dri: 81,
            def: 91,
            phy: 89
        }
    },
    "zion_suzuki": {
        id: "zion_suzuki",
        name: "스즈키 자이온",
        rating: 89,
        position: "GK",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "ASTON VILLA",
        image: "player2/스즈키 자이온.webp",
        rarity: "special",
        description: "뛰어난 반사 신경과 넓은 수비 범위, 침착한 빌드업 능력을 겸비한 일본 국가대표 수문장 스즈키 자이온입니다. 압도적인 피지컬을 바탕으로 공중볼을 장악하고 결정적인 일대일 상황에서도 강한 존재감을 보이는 스페셜 골키퍼입니다.",
        theme: {
            primary: "#670e36",
            secondary: "#95bfe5",
            glow: "#00a3e0"
        },
        stats: {
            pac: 83,
            sho: 75,
            pas: 80,
            dri: 84,
            def: 90,
            phy: 88
        }
    },
    "erling_haaland": {
        id: "erling_haaland",
        name: "홀란드",
        rating: 91,
        position: "ST",
        nation: "Norway",
        nationFlag: "https://flagcdn.com/w40/no.png",
        club: "MANCHESTER CITY",
        image: "player2/홀란드.webp",
        rarity: "worldclass",
        description: "압도적인 폭발력과 가공할 만한 피지컬로 골문을 폭격하는 세계 최고의 스트라이커 홀란드입니다. 가공할 만한 스피드와 가공할 만한 슈팅 능력, 그리고 상대 수비진을 힘으로 짓누르는 압도적인 제공권으로 무수한 득점 기록을 갈아치우는 월드클래스 해결사입니다.",
        theme: {
            primary: "#112233",
            secondary: "#6cabdd",
            glow: "#00f2fe"
        },
        stats: {
            pac: 90,
            sho: 91,
            pas: 72,
            dri: 82,
            def: 40,
            phy: 93
        }
    },
    "takumi_minamino": {
        id: "takumi_minamino",
        name: "미나미노",
        rating: 89,
        position: "AM",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "MONACO",
        image: "player2/미나미노.webp",
        rarity: "special",
        description: "뛰어난 공간 침투와 연계 플레이, 그리고 날카로운 결정력을 갖춘 AS 모나코 소속의 일본 대표팀 공격형 미드필더 미나미노입니다. 공수 양면에서 높은 전술적 이해도를 발휘하며 기회를 창출하는 스페셜 미드필더입니다.",
        theme: {
            primary: "#e20613",
            secondary: "#ffffff",
            glow: "#ff3e6c"
        },
        stats: {
            pac: 84,
            sho: 84,
            pas: 89,
            dri: 90,
            def: 55,
            phy: 72
        }
    },
    "junya_ito": {
        id: "junya_ito",
        name: "이토 준야",
        rating: 89,
        position: "RW",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "REIMS",
        image: "player2/이토준야.webp",
        rarity: "special",
        description: "폭발적인 주력과 상대 측면을 완전히 허무는 크로스 능력을 자랑하는 스타드 랭스 소속의 일본 대표팀 윙어 이토 준야입니다. 빠른 역습의 핵심 자원이자 저돌적인 드리블 돌파가 장점인 스페셜 윙어입니다.",
        theme: {
            primary: "#c8102e",
            secondary: "#ffffff",
            glow: "#ffd700"
        },
        stats: {
            pac: 94,
            sho: 84,
            pas: 83,
            dri: 89,
            def: 65,
            phy: 70
        }
    },
    "cho_yu_min": {
        id: "cho_yu_min",
        name: "조유민",
        rating: 83,
        position: "CB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/조유민.webp",
        rarity: "special",
        description: "강인한 제공권 장악력과 뛰어난 수비 리딩 능력을 바탕으로 대표팀 수비의 한 축을 담당하는 센터백 조유민입니다. 파이팅 넘치는 대인 마크와 세트피스 상황에서의 득점력까지 겸비한 스페셜 수비수입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 78,
            sho: 48,
            pas: 70,
            dri: 68,
            def: 84,
            phy: 82
        }
    },
    "neymar": {
        id: "neymar",
        name: "네이마르",
        playerKey: "neymar",
        recordName: "네이마르",
        rating: 89,
        position: "LW",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "AL HILAL",
        image: "player2/네이마르.webp",
        rarity: "legend",
        description: "화려한 드리블과 창의적인 플레이로 전 세계 축구팬들을 사로잡는 브라질의 리빙 레전드 공격수 네이마르입니다. 폭발적인 볼 컨트롤, 민첩한 페인트 동작, 그리고 날카로운 킥 능력으로 경기의 판도를 뒤흔드는 월드클래스 크랙입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 87,
            sho: 84,
            pas: 86,
            dri: 92,
            def: 37,
            phy: 61
        }
    },
    "luka_modric": {
        id: "luka_modric",
        name: "루카 모드리치",
        rating: 89,
        position: "CM",
        nation: "Croatia",
        nationFlag: "https://flagcdn.com/w40/hr.png",
        club: "REAL MADRID",
        image: "player2/모드리치.webp",
        rarity: "legend",
        description: "지치지 않는 체력과 환상적인 아웃프런트 패스, 완벽한 경기 조율로 발롱도르를 수상한 크로아티아의 중원 사령탑 루카 모드리치입니다. 뛰어난 축구 지능과 탈압박 능력으로 팀의 공수 밸런스를 조율하는 전설적인 미드필더입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 73,
            sho: 76,
            pas: 90,
            dri: 88,
            def: 72,
            phy: 66
        }
    },
    "koo_ja_cheol": {
        id: "koo_ja_cheol",
        name: "구자철",
        rating: 88,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/구자철.webp",
        rarity: "special",
        description: "대한민국 중원의 지휘자이자 멀티 플레이어의 정석인 구자철입니다. 뛰어난 축구 지능, 날카로운 패싱력, 그리고 헌신적인 활동량으로 대표팀의 전성기를 이끌었던 전설적인 미드필더입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 80,
            sho: 85,
            pas: 89,
            dri: 86,
            def: 78,
            phy: 84
        }
    },
    "na_sang_ho": {
        id: "na_sang_ho",
        name: "나상호",
        playerKey: "na_sang_ho",
        recordName: "나상호",
        rating: 88,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/나상호.webp",
        rarity: "special",
        description: "왕성한 활동량과 폭발적인 스피드를 무기로 전방 압박과 돌파를 이끄는 국가대표 윙어 나상호입니다. 지치지 않는 기동력과 날카로운 컷인 슛으로 상대 측면을 흔드는 해결사입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 91,
            sho: 86,
            pas: 83,
            dri: 88,
            def: 48,
            phy: 78
        }
    },
    "mbappe": {
        id: "mbappe",
        name: "음바페",
        playerKey: "mbappe",
        recordName: "음바페",
        rating: 92,
        position: "ST",
        nation: "France",
        nationFlag: "https://flagcdn.com/w40/fr.png",
        club: "REAL MADRID",
        image: "player2/음바페.webp",
        rarity: "legend",
        description: "폭발적인 주력과 경이로운 골 결정력으로 상대 수비진을 무력화하는 세계 최고의 공격수 음바페입니다. 가공할 만한 스피드와 정교한 드리블, 침착한 마무리 능력을 겸비한 월드클래스 크랙입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 96,
            sho: 92,
            pas: 81,
            dri: 93,
            def: 37,
            phy: 79
        }
    },
    "lamine_yamal": {
        id: "lamine_yamal",
        name: "라민 야말",
        playerKey: "lamine_yamal",
        recordName: "라민 야말",
        rating: 89,
        position: "RW",
        nation: "Spain",
        nationFlag: "https://flagcdn.com/w40/es.png",
        club: "BARCELONA",
        image: "player2/라민야말.webp",
        rarity: "legend",
        description: "바르셀로나와 스페인의 미래를 짊어진 역대급 천재 윙어 라민 야말입니다. 나이를 무색게 하는 뛰어난 경기 영향력, 정교한 드리블 돌파, 그리고 날카로운 컷인 플레이와 창의적인 패스로 측면을 파괴합니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 89,
            sho: 83,
            pas: 86,
            dri: 91,
            def: 35,
            phy: 68
        }
    },
    "ruben_dias": {
        id: "ruben_dias",
        name: "후벵 디아스",
        rating: 90,
        position: "CB",
        nation: "Portugal",
        nationFlag: "https://flagcdn.com/w40/pt.png",
        club: "MANCHESTER CITY",
        image: "player2/후뱅디아스.webp",
        rarity: "legend",
        description: "맨체스터 시티의 후방을 든든하게 책임지는 세계 최고의 센터백 후벵 디아스입니다. 뛰어난 수비 지능과 탁월한 대인 방어, 강력한 공중볼 장악력뿐만 아니라 강인한 리더십으로 수비 라인을 지휘하는 사령탑입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 72,
            sho: 40,
            pas: 73,
            dri: 69,
            def: 91,
            phy: 89
        }
    },
    "neuer": {
        id: "neuer",
        name: "노이어",
        rating: 91,
        position: "GK",
        nation: "Germany",
        nationFlag: "https://flagcdn.com/w40/de.png",
        club: "BAYERN MUNICH",
        image: "player2/노이어.webp",
        rarity: "legend",
        description: "현대 축구 골키퍼의 패러다임을 바꾼 스위퍼-키퍼의 시조이자 독일 축구의 살아있는 전설 마누엘 노이어입니다. 경이로운 반사 신경, 압도적인 일대일 저지 능력은 물론, 넓은 수비 범위와 필드 플레이어 수준의 정교한 빌드업 능력을 자랑합니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 88,
            sho: 89,
            pas: 91,
            dri: 92,
            def: 90,
            phy: 87
        }
    },
    "na_sang_ho_L": {
        id: "na_sang_ho_L",
        name: "나상호",
        playerKey: "na_sang_ho",
        recordName: "나상호",
        rating: 90,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/나상호.webp",
        rarity: "legend",
        description: "왕성한 활동량과 폭발적인 스피드로 상대 측면을 파괴하는 레전드 윙어 나상호입니다. 경이로운 기동력과 한층 더 날카로워진 득점 감각으로 경기의 판도를 조율하는 전설적인 해결사입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 93,
            sho: 88,
            pas: 85,
            dri: 90,
            def: 50,
            phy: 80
        }
    },
    "hwang_in_beom_L": {
        id: "hwang_in_beom_L",
        name: "황인범",
        playerKey: "hwang_in_beom",
        recordName: "황인범",
        rating: 88,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/황인범.webp",
        rarity: "legend",
        description: "대한민국 중원의 마에스트로이자 전설적인 패스 마스터 황인범입니다. 독보적인 전방 조율 능력과 컴퓨터 패스, 넓은 시야와 탈압박으로 팀의 중원을 완벽히 지휘하는 전설의 미드필더입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 82,
            sho: 80,
            pas: 92,
            dri: 91,
            def: 77,
            phy: 81
        }
    },
    "son_heung_min_W": {
        id: "son_heung_min_W",
        name: "손흥민",
        playerKey: "son_heung_min",
        recordName: "손흥민",
        rating: 91,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "LA FC",
        image: "player/손흥민.webp",
        rarity: "worldclass",
        description: "대한민국 축구 역사상 최고의 전설이자 잉글랜드 프리미어리그 득점왕 출신의 월드클래스 사령탑 손흥민입니다. 경이로운 슛 감각과 양발 폭격, 전속력 스피드와 결정력으로 세계 무대를 정복한 최고 존엄 월드클래스 거장입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 93,
            sho: 91,
            pas: 86,
            dri: 89,
            def: 44,
            phy: 74
        }
    },
    "semenyo": {
        id: "semenyo",
        name: "세메뇨",
        rating: 87,
        position: "RW",
        nation: "Ghana",
        nationFlag: "https://flagcdn.com/w40/gh.png",
        club: "BOURNEMOUTH",
        image: "player2/세메뇨.webp",
        rarity: "special",
        description: "폭발적인 피지컬과 강력한 양발 슈팅 능력을 바탕으로 잉글랜드 프리미어리그를 흔드는 본머스의 공격수 세메뇨입니다. 압도적인 주력과 강력한 대인 돌파로 상대 수비진을 무너뜨리는 스페셜 윙어입니다.",
        theme: {
            primary: "#ba0c2f",
            secondary: "#000000",
            glow: "#ff3e6c"
        },
        stats: {
            pac: 91,
            sho: 86,
            pas: 80,
            dri: 87,
            def: 47,
            phy: 86
        }
    },
    "ao_tanaka": {
        id: "ao_tanaka",
        name: "다나카 아오",
        rating: 89,
        position: "CM",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "LEEDS UNITED",
        image: "player2/다나카 아오.webp",
        rarity: "special",
        description: "뛰어난 활동량과 높은 축구 지능, 날카로운 전진 침투로 중원을 조율하는 일본 대표팀 핵심 미드필더 다나카 아오입니다. 안정적인 빌드업과 정교한 오프더볼 움직임으로 기회를 창출하는 스페셜 미드필더입니다.",
        theme: {
            primary: "#1d2b58",
            secondary: "#ffb700",
            glow: "#4facfe"
        },
        stats: {
            pac: 83,
            sho: 84,
            pas: 88,
            dri: 87,
            def: 83,
            phy: 85
        }
    },
    "donnarumma": {
        id: "donnarumma",
        name: "돈나룸마",
        rating: 92,
        position: "GK",
        nation: "Italy",
        nationFlag: "https://flagcdn.com/w40/it.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/돈나룸마.webp",
        rarity: "legend",
        description: "압도적인 체격 조건과 경이로운 반사 신경으로 이탈리아와 파리 생제르맹의 골문을 사수하는 세계 최고의 수문장 지안루이지 돈나룸마입니다. Euro 2020 MVP 출신의 압도적인 일대일 저지 능력과 경이로운 핑거 팁 세이브를 자랑하는 전설의 골키퍼입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 90,
            sho: 90,
            pas: 92,
            dri: 93,
            def: 91,
            phy: 89
        }
    },
    "van_dijk": {
        id: "van_dijk",
        name: "반다이크",
        rating: 90,
        position: "CB",
        nation: "Netherlands",
        nationFlag: "https://flagcdn.com/w40/nl.png",
        club: "LIVERPOOL",
        image: "player2/반다이크.webp",
        rarity: "legend",
        description: "압도적인 피지컬과 탁월한 수비 리딩 능력으로 리버풀과 네덜란드의 수비벽을 구축하는 세계 최고의 센터백 버질 반다이크입니다. 통곡의 벽이라 불리는 공중볼 장악력, 침착한 대인 수비, 그리고 정확한 롱패스 빌드업 능력을 겸비한 전설의 수비 사령탑입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 78,
            sho: 60,
            pas: 74,
            dri: 72,
            def: 92,
            phy: 88
        }
    },
    "rodri": {
        id: "rodri",
        name: "로드리",
        rating: 91,
        position: "CM",
        nation: "Spain",
        nationFlag: "https://flagcdn.com/w40/es.png",
        club: "MANCHESTER CITY",
        image: "player2/로드리.webp",
        rarity: "legend",
        description: "2024 발롱도르 수상에 빛나는 세계 최고의 수비형 미드필더이자 맨체스터 시티와 스페인의 무패 행진을 이끈 중원의 지배자 로드리입니다. 완벽한 경기 조율, 강력한 중거리 슈팅, 그리고 빈틈없는 수비 커버 능력과 패스 성공률을 자랑하는 현대 축구의 정점입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 72,
            sho: 84,
            pas: 89,
            dri: 85,
            def: 90,
            phy: 89
        }
    },
    "foden": {
        id: "foden",
        name: "포든",
        rating: 90,
        position: "RW",
        nation: "England",
        nationFlag: "https://flagcdn.com/w40/gb-eng.png",
        club: "MANCHESTER CITY",
        image: "player2/포든.webp",
        rarity: "legend",
        description: "맨체스터 시티와 잉글랜드의 황금기를 이끄는 최고의 테크니션이자 EPL 올해의 선수 필 포든입니다. 환상적인 퍼스트 터치와 유려한 탈압박 드리블, 자로 잰 듯한 왼발 슈팅과 창의적인 플레이메이킹으로 상대 수비진을 완벽하게 무너뜨리는 전설적인 크랙입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 87,
            sho: 88,
            pas: 89,
            dri: 91,
            def: 58,
            phy: 68
        }
    },
    "kaoru_mitoma_L": {
        id: "kaoru_mitoma_L",
        name: "미토마",
        playerKey: "kaoru_mitoma",
        recordName: "미토마",
        rating: 90,
        position: "LW",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "BRIGHTON",
        image: "player2/미토마.webp",
        rarity: "legend",
        description: "독보적인 아웃프런트 킥과 경이로운 드리블 돌파로 프리미어리그를 뒤흔든 전설적인 윙어 미토마입니다. 상대를 얼어붙게 만드는 전매특허 잔발 드리블과 정교한 크로스, 폭발적인 결정력으로 경기를 지배하는 레전드 크랙입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 93,
            sho: 84,
            pas: 86,
            dri: 95,
            def: 46,
            phy: 74
        }
    },
    "kim_jin_gyu_S": {
        id: "kim_jin_gyu_S",
        name: "김진규",
        playerKey: "kim_jin_gyu",
        recordName: "김진규",
        rating: 86,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "JEONBUK",
        image: "player/김진규.webp",
        rarity: "special",
        description: "정교한 탈압박과 자로 잰 듯한 전진 패스로 중원을 완벽하게 지휘하는 전북 현대의 스페셜 플레이메이커 김진규입니다. 넓은 시야와 침착한 경기 운영, 그리고 공수의 연결고리 역할을 훌륭히 수행하는 마에스트로입니다.",
        theme: {
            primary: "#005a3c",
            secondary: "#ffd700",
            glow: "#00ff87"
        },
        stats: {
            pac: 80,
            sho: 78,
            pas: 88,
            dri: 85,
            def: 76,
            phy: 79
        }
    },
    "micky_van_de_ven": {
        id: "micky_van_de_ven",
        name: "미키 반더벤",
        rating: 89,
        position: "CB",
        nation: "Netherlands",
        nationFlag: "https://flagcdn.com/w40/nl.png",
        club: "TOTTENHAM",
        image: "player2/미키반더벤.webp",
        rarity: "legend",
        description: "프리미어리그 역사상 최고 순간 속도를 기록한 압도적인 초스피드 센터백 미키 판 더 펜입니다. 193cm의 거구에도 폭발적인 주력으로 수비 뒷공간을 완벽히 지워내며, 정확한 태클과 피지컬로 토트넘과 네덜란드의 후방을 든든하게 책임지는 전설적인 수비수입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 92,
            sho: 45,
            pas: 75,
            dri: 76,
            def: 89,
            phy: 87
        }
    },
    "casemiro": {
        id: "casemiro",
        name: "카세미루",
        rating: 90,
        position: "CB",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "MANCHESTER UTD",
        image: "player2/카세미루.webp",
        rarity: "legend",
        description: "UEFA 챔피언스리그 5회 우승에 빛나는 세계 최고의 수비형 미드필더 카세미루입니다. 압도적인 피지컬과 빈틈없는 태클, 탁월한 인터셉트 능력으로 상대의 공격 흐름을 완벽히 차단하는 중원의 탱크이자 불멸의 전설입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 72,
            sho: 78,
            pas: 84,
            dri: 80,
            def: 91,
            phy: 91
        }
    },
    "szoboszlai": {
        id: "szoboszlai",
        name: "소보슬라이",
        rating: 89,
        position: "CM",
        nation: "Hungary",
        nationFlag: "https://flagcdn.com/w40/hu.png",
        club: "LIVERPOOL",
        image: "player2/소보슬라이.webp",
        rarity: "legend",
        description: "폭발적인 오른발 킥력과 환상적인 중거리 슈팅으로 안필드를 열광시키는 리버풀과 헝가리의 에이스 소보슬라이입니다. 지치지 않는 기동력과 전방 압박, 자로 잰 듯한 킬패스와 탈압박으로 중원을 지휘하는 전설적인 플레이메이커입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 85,
            sho: 87,
            pas: 89,
            dri: 88,
            def: 72,
            phy: 82
        }
    },
    "takefusa_kubo": {
        id: "takefusa_kubo",
        name: "쿠보",
        rating: 91,
        position: "AM",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "REAL SOCIEDAD",
        image: "player2/쿠보.webp",
        rarity: "legend",
        description: "정교한 왼발 볼 컨트롤과 번뜩이는 축구 지능으로 라리가를 매료시킨 일본의 천재 플레이메이커 쿠보 다케후사입니다. 민첩한 탈압박 드리블과 허를 찌르는 킬패스, 그리고 상대 골망을 흔드는 날카로운 슈팅력을 겸비하여 팀의 공격을 진두지휘하는 전설적인 공격형 미드필더입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 90,
            sho: 86,
            pas: 90,
            dri: 94,
            def: 48,
            phy: 69
        }
    },
    "lee_jae_sung_L": {
        id: "lee_jae_sung_L",
        name: "이재성",
        playerKey: "lee_jae_sung",
        recordName: "이재성",
        rating: 87,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player/이재성.webp",
        rarity: "legend",
        description: "독일 분데스리가와 대한민국 축구 국가대표팀의 핵심이자 지치지 않는 심장 이재성입니다. 독보적인 활동량과 영리한 축구 지능, 날카로운 공간 침투와 킬패스, 그리고 상대의 빌드업을 차단하는 헌신적인 전방 압박으로 공수 양면에서 경기를 지배하는 전설적인 마에스트로입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 84,
            sho: 82,
            pas: 89,
            dri: 87,
            def: 76,
            phy: 80
        }
    },
    "super_messi": {
        id: "super_messi",
        name: "S메시",
        playerKey: "lionel_messi",
        recordName: "리오넬 메시",
        rating: 95,
        position: "AM",
        nation: "Argentina",
        nationFlag: "https://flagcdn.com/w40/ar.png",
        club: "INTER MIAMI",
        image: "player2/슈퍼 메시.webp",
        rarity: "super",
        description: "도전모드 시즌 1 전승 우승의 영광으로 탄생한 전설을 초월한 궁극의 신화, 슈퍼 리오넬 메시(S메시)입니다. 한층 더 진화한 파괴적인 슈팅력과 범접할 수 없는 예술적인 드리블, 신의 시야로 경기장을 지배하는 절대적인 월드 넘버원 슈퍼스타입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 88,
            sho: 95,
            pas: 95,
            dri: 96,
            def: 51,
            phy: 72
        }
    },
    "super_mbappe": {
        id: "super_mbappe",
        name: "S음바페",
        playerKey: "mbappe",
        recordName: "음바페",
        rating: 94,
        position: "ST",
        nation: "France",
        nationFlag: "https://flagcdn.com/w40/fr.png",
        club: "REAL MADRID",
        image: "player2/S음바페.webp",
        rarity: "super",
        description: "전설을 초월한 궁극의 스피드 스타, 슈퍼 킬리안 음바페(S음바페)입니다. 번개 같은 폭발적 가속도와 극한의 질주력, 골문 구석을 완벽하게 꿰뚫는 가공할 슈팅 결정력으로 상대 수비진을 완벽히 무너뜨리는 최강의 월드클래스 크랙입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 96,
            sho: 95,
            pas: 82,
            dri: 93,
            def: 39,
            phy: 81
        }
    },
    "ronaldo_nazario": {
        id: "ronaldo_nazario",
        name: "호나우두",
        playerKey: "ronaldo_nazario",
        recordName: "호나우두",
        rating: 92,
        position: "ST",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "BRAZIL",
        image: "player2/호나우두.webp",
        rarity: "legend",
        description: "축구 역사상 가장 경이로운 천재 스트라이커이자 '일 페노메노(El Fenómeno)'로 불린 영원한 황제 호나우두입니다. 수비수를 단숨에 무너뜨리는 폭발적인 스피드와 화려한 헛다리 드리블, 그리고 골키퍼마저 제쳐버리는 완벽한 골 결정력으로 2002 한일 월드컵 득점왕과 우승을 이끈 불멸의 전설입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 95,
            sho: 94,
            pas: 81,
            dri: 93,
            def: 38,
            phy: 84
        }
    },
    "super_ki_sung_yueng": {
        id: "super_ki_sung_yueng",
        name: "S기성용",
        playerKey: "ki_sung_yueng",
        recordName: "기성용",
        rating: 94,
        position: "CM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/슈퍼 기성용.webp",
        rarity: "super",
        description: "전설을 초월한 궁극의 마스터 플레이메이커, 슈퍼 기성용(S기성용)입니다. 중원을 완벽히 지배하는 컴퓨터 같은 초정밀 롱패스와 대포알 중거리 슈팅, 유려한 탈압박과 탁월한 피지컬로 경기 조율의 마법을 부리는 대한민국 최고의 사령관입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 80,
            sho: 89,
            pas: 95,
            dri: 90,
            def: 84,
            phy: 87
        }
    },
    "shinji_kagawa": {
        id: "shinji_kagawa",
        name: "카가와 신지",
        rating: 90,
        position: "CM",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "DORTMUND",
        image: "player2/카가와 신지.webp",
        rarity: "legend",
        description: "분데스리가 2연패와 맨체스터 유나이티드 우승을 이끈 아시아 축구 역사상 최고의 공격형 미드필더 카가와 신지입니다. 번뜩이는 퍼스트 터치와 유려한 탈압박, 자로 잰 듯한 킬패스와 침투 득점력으로 도르트문트의 황금기를 지휘한 전설적인 플레이메이커입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 85,
            sho: 86,
            pas: 91,
            dri: 92,
            def: 74,
            phy: 70
        }
    },
    "park_joo_ho": {
        id: "park_joo_ho",
        name: "박주호",
        rating: 91,
        position: "LB",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "DORTMUND",
        image: "player2/박주호.webp",
        rarity: "legend",
        description: "유럽 명문 FC 바젤, 마인츠, 보루시아 도르트문트와 대한민국 축구 국가대표팀을 빛낸 전설적인 레프트백 박주호입니다. 영리한 축구 지능과 탄탄한 기본기, 지치지 않는 왕성한 활동량과 정교한 왼발 크로스로 측면과 중원을 완벽하게 지배한 멀티플레이어입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 87,
            sho: 73,
            pas: 89,
            dri: 88,
            def: 90,
            phy: 86
        }
    },
    "park_chu_young": {
        id: "park_chu_young",
        name: "박주영",
        rating: 91,
        position: "ST",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/박주영.webp",
        rarity: "legend",
        description: "대한민국 축구 역사상 최고의 '축구 천재'이자 올림픽 동메달 신화의 주역, 박주영입니다. 번뜩이는 퍼스트 터치와 유려한 턴 동작, 상대 수비진의 허를 찌르는 환상적인 프리킥과 무결점 헤더, 그리고 결정적인 순간 골망을 가르는 완벽한 골 결정력으로 온 국민을 열광시킨 불멸의 전설적인 스트라이커입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 84,
            sho: 92,
            pas: 86,
            dri: 91,
            def: 52,
            phy: 90
        }
    },
    "super_son": {
        id: "super_son",
        name: "S손흥민",
        playerKey: "son_heung_min",
        recordName: "손흥민",
        rating: 94,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "LA FC",
        image: "player2/슈퍼 손흥민.webp",
        rarity: "super",
        description: "전설을 초월한 궁극의 캡틴이자 아시아 역대 최고의 골잡이, 슈퍼 손흥민(S손흥민)입니다. 폭발적인 스피드와 한층 더 정교해진 양발 감아차기 슈팅, 환상적인 드리블 돌파로 상대 골문을 무자비하게 폭격하는 궁극의 월드클래스 피니셔입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 95,
            sho: 95,
            pas: 87,
            dri: 90,
            def: 54,
            phy: 76
        }
    },
    "bouanga": {
        id: "bouanga",
        name: "부앙가",
        rating: 91,
        position: "LW",
        nation: "Gabon",
        nationFlag: "https://flagcdn.com/w40/ga.png",
        club: "LA FC",
        image: "player2/부앙가.webp",
        rarity: "legend",
        description: "미국 MLS 무대를 평정한 득점왕이자 LA FC와 가봉 국가대표팀의 폭발적인 에이스 드니 부앙가입니다. 수비수를 단숨에 제치는 가공할 만한 스프린트와 화려한 드리블 돌파, 그리고 측면에서 중앙으로 파고들어 골문 구석을 꿰뚫는 치명적인 결정력을 자랑하는 전설적인 윙어입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 94,
            sho: 91,
            pas: 83,
            dri: 89,
            def: 45,
            phy: 78
        }
    },
    "eom_ji_sung": {
        id: "eom_ji_sung",
        name: "엄지성",
        rating: 88,
        position: "LW",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "SWANSEA",
        image: "player2/엄지성.webp",
        rarity: "special",
        description: "잉글랜드 챔피언십 스완지 시티와 대한민국 국가대표팀의 미래를 이끄는 특급 테크니션 윙어 엄지성입니다. 번뜩이는 순간 가속도와 유려한 탈압박 드리블, 상대 측면을 허물고 감아 차는 예리한 킥력과 과감한 결정력을 지닌 스페셜 크랙입니다.",
        theme: {
            primary: "#da1a32",
            secondary: "#1d2b58",
            glow: "#ff2a55"
        },
        stats: {
            pac: 89,
            sho: 86,
            pas: 82,
            dri: 89,
            def: 58,
            phy: 76
        }
    },
    "super_kim_seung_gyu": {
        id: "super_kim_seung_gyu",
        name: "S김승규",
        playerKey: "kim_seung_gyu",
        recordName: "김승규",
        rating: 94,
        position: "GK",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/슈퍼 김승규.webp",
        rarity: "super",
        description: "전설을 초월한 궁극의 수문장이자 벤투호 빌드업 축구의 황금빛 방패, 슈퍼 김승규(S김승규)입니다. 동물적인 반사신경과 경이로운 선방 능력으로 골문을 든든하게 지켜내며, 필드 플레이어 수준의 정교한 롱패스로 후방 빌드업을 완성하는 대한민국 최고의 골키퍼입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 91,
            sho: 88,
            pas: 93,
            dri: 91,
            def: 94,
            phy: 90
        }
    },
    "keisuke_honda": {
        id: "keisuke_honda",
        name: "혼다 케이스케",
        rating: 91,
        position: "AM",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "AC MILAN",
        image: "player2/혼다.webp",
        rarity: "legend",
        description: "아시아 축구의 상징이자 독보적인 왼발 무회전 프리킥 마스터, 전설의 공격수 혼다 케이스케입니다. AC 밀란의 10번이자 세 차례 월드컵에서 연속 골과 도움을 기록한 불굴의 승부사로, 강력한 피지컬과 날카로운 왼발 킥, 정교한 플레이메이킹으로 측면과 중앙을 지배하는 레전드 윙어입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 88,
            sho: 92,
            pas: 91,
            dri: 89,
            def: 60,
            phy: 87
        }
    },
    "mohamed_salah": {
        id: "mohamed_salah",
        name: "모하메드 살라",
        rating: 91,
        position: "RW",
        nation: "Egypt",
        nationFlag: "https://flagcdn.com/w40/eg.png",
        club: "LIVERPOOL",
        image: "player2/살라.webp",
        rarity: "legend",
        description: "이집트의 파라오이자 안필드의 영원한 전설, 리버풀의 특급 윙어 모하메드 살라입니다. 폭발적인 가속력과 정교한 왼발 감아차기, 수비진을 허무는 탁월한 드리블로 프리미어리그 득점왕과 챔피언스리그를 제패한 세계 최고의 월드클래스 골잡이입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 93,
            sho: 91,
            pas: 86,
            dri: 91,
            def: 45,
            phy: 77
        }
    },
    "ademola_lookman": {
        id: "ademola_lookman",
        name: "루크먼",
        rating: 89,
        position: "LW",
        nation: "Nigeria",
        nationFlag: "https://flagcdn.com/w40/ng.png",
        club: "ATLETICO MADRID",
        image: "player2/루크먼.webp",
        rarity: "special",
        description: "폭발적인 순간 가속도와 화려한 양발 드리블, 치명적인 결정력으로 유럽 무대를 평정한 아틀레티코 마드리드의 나이지리아 특급 윙어 루크먼입니다. 수비진의 타이밍을 빼앗는 감각적인 탈압박과 날카로운 감아차기로 경기의 판도를 뒤바꾸는 스페셜 크랙입니다.",
        theme: {
            primary: "#cb3524",
            secondary: "#272e61",
            glow: "#ff3e6c"
        },
        stats: {
            pac: 92,
            sho: 88,
            pas: 83,
            dri: 90,
            def: 44,
            phy: 75
        }
    },
    "darwin_nunez": {
        id: "darwin_nunez",
        name: "다르윈 누네스",
        rating: 90,
        position: "ST",
        nation: "Uruguay",
        nationFlag: "https://flagcdn.com/w40/uy.png",
        club: "LIVERPOOL",
        image: "player2/다르윈 누네스.webp",
        rarity: "special",
        description: "폭발적인 스프린트와 압도적인 피지컬, 저돌적인 오프더볼 침투로 상대 수비진을 초토화시키는 리버풀과 우루과이의 특급 스트라이커 다르윈 누네스입니다. 강력한 슈팅과 박스 안에서의 파괴적인 제공권 장악으로 결정적인 순간마다 골망을 흔드는 스페셜 골잡이입니다.",
        theme: {
            primary: "#c8102e",
            secondary: "#00b2a9",
            glow: "#ff2a55"
        },
        stats: {
            pac: 93,
            sho: 90,
            pas: 80,
            dri: 86,
            def: 46,
            phy: 89
        }
    },
    "ayase_ueda": {
        id: "ayase_ueda",
        name: "우에다",
        rating: 90,
        position: "ST",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "FEYENOORD",
        image: "player2/우에다.webp",
        rarity: "special",
        description: "폭발적인 라인 브레이킹 침투와 탁월한 양발 골 결정력, 압도적인 공중볼 타점을 자랑하는 네덜란드 페예노르트와 일본 대표팀의 핵심 스트라이커 우에다입니다. 저돌적인 포스트 플레이와 박스 안에서의 날카로운 원샷원킬 슈팅으로 팀의 공격을 책임지는 스페셜 골잡이입니다.",
        theme: {
            primary: "#d00027",
            secondary: "#ffffff",
            glow: "#ff2a55"
        },
        stats: {
            pac: 88,
            sho: 91,
            pas: 80,
            dri: 85,
            def: 48,
            phy: 87
        }
    },
    "david_beckham": {
        id: "david_beckham",
        name: "데이비드 베컴",
        rating: 92,
        position: "AM",
        nation: "England",
        nationFlag: "https://flagcdn.com/w40/gb-eng.png",
        club: "MANCHESTER UTD",
        image: "player2/베컴.webp",
        rarity: "legend",
        description: "축구 역사상 가장 아름다운 궤적을 그리는 '프리킥의 마술사'이자 맨체스터 유나이티드와 잉글랜드의 영원한 7번, 데이비드 베컴입니다. 자로 잰 듯 정확하게 배달되는 환상적인 택배 크로스와 정밀한 킬패스, 골문 구석을 꿰뚫는 전설적인 프리킥, 그리고 경기 내내 지치지 않고 13km를 누비는 압도적인 활동량으로 피치를 지배한 불멸의 레전드입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 87,
            sho: 90,
            pas: 95,
            dri: 89,
            def: 72,
            phy: 85
        }
    },
    "ritsu_doan": {
        id: "ritsu_doan",
        name: "도안 리츠",
        rating: 91,
        position: "AM",
        nation: "Japan",
        nationFlag: "https://flagcdn.com/w40/jp.png",
        club: "FREIBURG",
        image: "player2/도안 리츠.webp",
        rarity: "special",
        description: "독일 분데스리가 SC 프라이부르크와 일본 대표팀의 핵심 공격형 미드필더 도안 리츠입니다. 전매특허인 저돌적인 우측면 돌파와 강력한 왼발 감아차기 중거리 슈팅, 좁은 공간에서의 정교한 탈압박 능력을 지니고 있으며, 성실한 전방 압박과 왕성한 기동력으로 경기 흐름을 바꾸는 스페셜 테크니션입니다.",
        theme: {
            primary: "#141414",
            secondary: "#e00028",
            glow: "#ff2a55"
        },
        stats: {
            pac: 89,
            sho: 90,
            pas: 88,
            dri: 91,
            def: 62,
            phy: 82
        }
    },
    "jude_bellingham": {
        id: "jude_bellingham",
        name: "주드 벨링엄",
        rating: 91,
        position: "AM",
        nation: "England",
        nationFlag: "https://flagcdn.com/w40/gb-eng.png",
        club: "REAL MADRID",
        image: "player2/벨링엄.webp",
        rarity: "legend",
        description: "스페인 라리가 레알 마드리드와 잉글랜드 대표팀의 차세대 축구 황제 주드 벨링엄입니다. 압도적인 피지컬과 정교한 테크닉을 겸비한 완성형 육각형 미드필더로, 결정적인 순간 터져 나오는 클러치 득점력과 경기를 지배하는 폭넓은 활동량으로 팀을 승리로 이끄는 전설적인 플레이메이커입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 82,
            sho: 88,
            pas: 89,
            dri: 91,
            def: 80,
            phy: 87
        }
    },
    "ousmane_dembele": {
        id: "ousmane_dembele",
        name: "우스만 뎀벨레",
        rating: 91,
        position: "RW",
        nation: "France",
        nationFlag: "https://flagcdn.com/w40/fr.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/뎀벨레.webp",
        rarity: "legend",
        description: "프랑스 리그 1 파리 생제르맹과 프랑스 대표팀의 특급 크랙 우스만 뎀벨레입니다. 양발을 자유자재로 구사하는 세계 최고 수준의 드리블러로, 폭발적인 순간 가속과 예측 불가능한 템포 조절로 상대 측면 수비를 완벽히 허무는 전설적인 윙어입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 94,
            sho: 87,
            pas: 88,
            dri: 93,
            def: 48,
            phy: 70
        }
    },
    "harry_kane": {
        id: "harry_kane",
        name: "해리 케인",
        rating: 93,
        position: "ST",
        nation: "England",
        nationFlag: "https://flagcdn.com/w40/gb-eng.png",
        club: "BAYERN MUNICH",
        image: "player2/헤리케인.webp",
        rarity: "worldclass",
        description: "독일 분데스리가 바이에른 뮌헨과 잉글랜드 대표팀의 주장이자 세계 최고의 완성형 스트라이커 해리 케인입니다. 양발을 가리지 않는 경이적인 골 결정력과 정밀한 슈팅 스킬은 물론, 2선까지 내려와 킬패스를 찔러주는 정상급 플레이메이킹과 묵직한 포스트플레이를 겸비한 월드클래스 넘버 나인입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 78,
            sho: 95,
            pas: 89,
            dri: 86,
            def: 52,
            phy: 90
        }
    },
    "raphinha": {
        id: "raphinha",
        name: "하피냐",
        rating: 93,
        position: "RW",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "FC BARCELONA",
        image: "player2/하피냐.webp",
        rarity: "worldclass",
        description: "스페인 라리가 FC 바르셀로나와 브라질 대표팀의 핵심 에이스이자 파괴적인 크랙 하피냐입니다. 폭발적인 순간 가속과 날카로운 왼발 킥, 저돌적인 돌파는 물론 지치지 않는 체력으로 상대 진영을 쉴 새 없이 압박하며 경기 흐름을 뒤바꾸는 월드클래스 윙어입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 94,
            sho: 90,
            pas: 89,
            dri: 92,
            def: 58,
            phy: 80
        }
    },
    "ronaldinho": {
        id: "ronaldinho",
        name: "호나우지뉴",
        playerKey: "ronaldinho",
        recordName: "호나우지뉴",
        rating: 92,
        position: "LW",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "FC BARCELONA",
        image: "player2/호나우지뉴.webp",
        rarity: "legend",
        description: "그라운드 위의 마술사이자 축구 역사상 가장 화려하고 창의적인 판타지스타 호나우지뉴입니다. 예측 불가능한 신기에 가까운 드리블과 마법 같은 노룩 패스, 전 세계 축구 팬들을 열광시킨 천진난만한 미소와 환상적인 프리킥으로 발롱도르와 챔피언스리그 정상을 정복한 영원한 외계인 레전드입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 92,
            sho: 90,
            pas: 93,
            dri: 95,
            def: 42,
            phy: 80
        }
    },
    "super_maradona": {
        id: "super_maradona",
        name: "S마라도나",
        playerKey: "maradona",
        recordName: "마라도나",
        rating: 95,
        position: "AM",
        nation: "Argentina",
        nationFlag: "https://flagcdn.com/w40/ar.png",
        club: "NAPOLI",
        image: "player2/마라도나.webp",
        rarity: "super",
        description: "축구의 신이자 나폴리와 아르헨티나의 영원한 영웅, 슈퍼 디에고 마라도나(S마라도나)입니다. 신기에 가까운 드리블 테크닉과 누구도 흉내 낼 수 없는 왼발 마술, 1986 멕시코 월드컵을 지배한 불멸의 천재성으로 그라운드를 호령한 축구 역사상 가장 위대한 No.10 판타지스타입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 92,
            sho: 94,
            pas: 95,
            dri: 96,
            def: 46,
            phy: 82
        }
    },
    "ferran_torres": {
        id: "ferran_torres",
        name: "페란 토레스",
        rating: 93,
        position: "LW",
        nation: "Spain",
        nationFlag: "https://flagcdn.com/w40/es.png",
        club: "FC BARCELONA",
        image: "player2/페란 토레스.webp",
        rarity: "worldclass",
        description: "스페인 라리가 FC 바르셀로나와 무적함대 스페인 대표팀의 날카로운 '상어(El Tiburón)', 페란 토레스입니다. 폭발적인 오프더볼 라인 브레이킹과 양발을 자유자재로 활용하는 정교한 골 결정력, 왕성한 전방 압박과 멀티 공격 포지션 소화 능력으로 상대 수비진의 빈틈을 거침없이 파고드는 월드클래스 공격수입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 93,
            sho: 91,
            pas: 87,
            dri: 91,
            def: 52,
            phy: 82
        }
    },
    "neymar_W": {
        id: "neymar_W",
        name: "네이마르",
        playerKey: "neymar",
        recordName: "네이마르",
        rating: 93,
        position: "LW",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/네이마르_W.webp",
        rarity: "worldclass",
        description: "화려한 삼바 리듬과 마법 같은 볼 컨트롤로 전 세계를 매료시킨 월드클래스 판타지스타, 네이마르 주니오르입니다. 번개 같은 순간 가속과 예측 불가능한 현란한 드리블, 수비 라인을 단숨에 허무는 치명적인 킬패스와 감각적인 피니싱으로 피치 위에서 찬란한 예술을 완성하는 축구 스타입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 94,
            sho: 91,
            pas: 89,
            dri: 95,
            def: 40,
            phy: 72
        }
    },
    "cucurella": {
        id: "cucurella",
        name: "쿠쿠렐라",
        rating: 92,
        position: "LB",
        nation: "Spain",
        nationFlag: "https://flagcdn.com/w40/es.png",
        club: "CHELSEA",
        image: "player2/쿠쿠렐라.webp",
        rarity: "legend",
        description: "스페인 무적함대의 유로 2024 우승을 이끈 핵심 레프트백이자 첼시 FC의 특급 수호신, 마르크 쿠쿠렐라입니다. 지칠 줄 모르는 폭발적인 활동량과 악착같은 대인 마크, 날카로운 태클과 번뜩이는 오버래핑 크로스로 왼쪽 측면 공수를 완벽하게 장악하는 전설적인 풀백입니다.",
        theme: {
            primary: "#000000",
            secondary: "#c39e5c",
            glow: "#ffd700"
        },
        stats: {
            pac: 90,
            sho: 72,
            pas: 88,
            dri: 89,
            def: 92,
            phy: 89
        }
    },
    "super_kaka": {
        id: "super_kaka",
        name: "S카카",
        playerKey: "kaka",
        recordName: "카카",
        rating: 95,
        position: "AM",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "AC MILAN",
        image: "player2/카카.webp",
        rarity: "super",
        description: "산 시로의 하얀 펠레이자 2007 발롱도르를 거머쥔 AC 밀란의 영원한 황태자, 슈퍼 카카(S카카)입니다. 수비진을 단숨에 허무는 폭발적인 고속 드리블과 치명적인 킬패스, 대지를 가르는 강력한 중거리 슈팅으로 그라운드를 지배하는 궁극의 공격형 미드필더입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 95,
            sho: 93,
            pas: 94,
            dri: 96,
            def: 49,
            phy: 82
        }
    },
    "zinedine_zidane": {
        id: "zinedine_zidane",
        name: "지단",
        rating: 94,
        position: "AM",
        nation: "France",
        nationFlag: "https://flagcdn.com/w40/fr.png",
        club: "FRANCE",
        image: "player2/지단.webp",
        rarity: "worldclass",
        description: "그라운드 위의 영원한 마에스트로이자 1998 프랑스 월드컵 우승과 발롱도르를 거머쥔 축구 역사상 최고의 플레이메이커 지네딘 지단입니다. 우아한 마르세유 턴과 압도적인 볼 컨트롤, 경기 전체를 꿰뚫어 보는 신의 시야와 송곳 같은 킬패스, 그리고 큰 무대마다 터지는 결정적인 클러치 득점력으로 중원을 완벽히 지배하는 월드클래스 지휘관입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 86,
            sho: 91,
            pas: 96,
            dri: 96,
            def: 72,
            phy: 88
        }
    },
    "super_lee_kang_in": {
        id: "super_lee_kang_in",
        name: "S이강인",
        playerKey: "lee_kang_in",
        recordName: "이강인",
        rating: 94,
        position: "AM",
        nation: "South Korea",
        nationFlag: "https://flagcdn.com/w40/kr.png",
        club: "KOREA",
        image: "player2/S이강인.webp",
        rarity: "super",
        description: "전설을 초월한 대한민국의 궁극의 천재 플레이메이커, 슈퍼 이강인(S이강인)입니다. 상대 압박을 우아하게 벗겨내는 마법 같은 탈압박과 면도날처럼 예리한 왼발 킬패스·정밀 크로스, 결정적인 왼발 감아차기 슈팅으로 경기의 흐름을 단숨에 뒤집는 월드클래스 에이스입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 89,
            sho: 93,
            pas: 96,
            dri: 96,
            def: 71,
            phy: 77
        }
    },
    "kepa": {
        id: "kepa",
        name: "케파",
        rating: 94,
        position: "GK",
        nation: "Spain",
        nationFlag: "https://flagcdn.com/w40/es.png",
        club: "SPAIN",
        image: "player2/케파.webp",
        rarity: "worldclass",
        description: "스페인 국가대표팀과 유럽 빅클럽의 골문을 지켜낸 동물적인 반사신경의 수문장, 케파 아리사발라가입니다. 결정적인 순간마다 팀을 구해내는 경이로운 슈퍼 세이브와 페널티킥 선방 능력, 그리고 정교한 발밑 빌드업으로 최후방을 완벽히 지배하는 월드클래스 골키퍼입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 92,
            sho: 87,
            pas: 93,
            dri: 92,
            def: 94,
            phy: 89
        }
    },
    "super_ronaldo_nazario": {
        id: "super_ronaldo_nazario",
        name: "S호나우두",
        playerKey: "ronaldo_nazario",
        recordName: "호나우두",
        rating: 95,
        position: "ST",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "BRAZIL",
        image: "player2/호나우두.webp",
        rarity: "super",
        description: "전설을 초월한 궁극의 축구 황제이자 '일 페노메노(El Fenómeno)', 슈퍼 호나우두(S호나우두)입니다. 수비진을 순식간에 무너뜨리는 경이로운 폭발력과 환상적인 헛다리 드리블, 골키퍼마저 무력화시키는 완벽한 골 결정력으로 2002 월드컵 정상을 지배한 축구 역사상 최강의 스트라이커입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 98,
            sho: 97,
            pas: 85,
            dri: 96,
            def: 41,
            phy: 87
        }
    },
    "super_ronaldinho": {
        id: "super_ronaldinho",
        name: "S호나우지뉴",
        playerKey: "ronaldinho",
        recordName: "호나우지뉴",
        rating: 95,
        position: "LW",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "BRAZIL",
        image: "player2/호나우지뉴.webp",
        rarity: "super",
        description: "전설을 초월한 그라운드의 궁극의 마술사, 슈퍼 호나우지뉴(S호나우지뉴)입니다. 누구도 예측할 수 없는 신기에 가까운 삼바 드리블과 마법 같은 노룩 패스, 환상적인 프리킥과 창조적인 플레이메이킹으로 전 세계를 매료시킨 브라질 역대 최고의 판타지스타입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 95,
            sho: 93,
            pas: 96,
            dri: 98,
            def: 45,
            phy: 83
        }
    },
    "desire_doue": {
        id: "desire_doue",
        name: "두에",
        rating: 94,
        position: "RW",
        nation: "France",
        nationFlag: "https://flagcdn.com/w40/fr.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/두에.webp",
        rarity: "worldclass",
        description: "파리 생제르맹(PSG)과 프랑스 대표팀의 차세대 슈퍼스타 크랙, 데지레 두에입니다. 현란한 발기술과 폭발적인 돌파력, 상대 수비를 얼어붙게 만드는 창조적인 드리블과 날카로운 감아차기 슈팅으로 빅매치마다 결정적인 활약을 펼치는 월드클래스 윙어입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 93,
            sho: 91,
            pas: 90,
            dri: 96,
            def: 58,
            phy: 79
        }
    },
    "vitinha": {
        id: "vitinha",
        name: "비티냐",
        rating: 94,
        position: "CM",
        nation: "Portugal",
        nationFlag: "https://flagcdn.com/w40/pt.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/비티냐.webp",
        rarity: "worldclass",
        description: "파리 생제르맹(PSG)과 포르투갈 국가대표팀의 중원을 지휘하는 차세대 마에스트로, 비티냐입니다. 유려한 턴과 탈압박 드리블, 경기 흐름을 완벽히 조율하는 정교한 패스 워크와 과감한 중거리 슈팅, 헌신적인 수비 가담까지 겸비한 월드클래스 중앙 미드필더입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 84,
            sho: 86,
            pas: 95,
            dri: 95,
            def: 81,
            phy: 78
        }
    },
    "nuno_mendes": {
        id: "nuno_mendes",
        name: "누누 멘데스",
        rating: 94,
        position: "LB",
        nation: "Portugal",
        nationFlag: "https://flagcdn.com/w40/pt.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/누누 멘데스.webp",
        rarity: "worldclass",
        description: "파리 생제르맹(PSG)과 포르투갈 국가대표팀의 왼쪽 측면을 지배하는 월드클래스 레프트백, 누누 멘데스입니다. 폭발적인 스피드와 저돌적인 오버래핑, 정교한 크로스와 탄탄한 대인 수비 능력까지 겸비해 공수 양면에서 상대를 압도하는 현대 축구의 대표 풀백입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 95,
            sho: 74,
            pas: 90,
            dri: 92,
            def: 93,
            phy: 90
        }
    },
    "marquinhos": {
        id: "marquinhos",
        name: "마르퀴뇨스",
        rating: 94,
        position: "CB",
        nation: "Brazil",
        nationFlag: "https://flagcdn.com/w40/br.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/마르퀴뇨스.webp",
        rarity: "worldclass",
        description: "파리 생제르맹(PSG)의 캡틴이자 브라질 국가대표팀의 핵심 수호신, 마르퀴뇨스입니다. 침착한 수비 리딩과 탁월한 인터셉트, 정확한 태클과 후방 빌드업을 책임지는 패스 능력, 그리고 흔들리지 않는 리더십으로 최후방을 굳건히 지키는 월드클래스 센터백입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 86,
            sho: 68,
            pas: 87,
            dri: 83,
            def: 95,
            phy: 93
        }
    },
    "achraf_hakimi": {
        id: "achraf_hakimi",
        name: "하키미",
        rating: 94,
        position: "RB",
        nation: "Morocco",
        nationFlag: "https://flagcdn.com/w40/ma.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/하키미.webp",
        rarity: "worldclass",
        description: "파리 생제르맹(PSG)과 모로코 국가대표팀의 오른쪽 측면을 질주하는 초고속 엔진, 아슈라프 하키미입니다. 세계 최정상급 스피드와 지치지 않는 왕성한 활동량, 날카로운 오버래핑 크로스와 결정적인 침투 득점력으로 경기의 판도를 흔드는 월드클래스 라이트백입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 96,
            sho: 80,
            pas: 91,
            dri: 93,
            def: 90,
            phy: 89
        }
    },
    "sergio_ramos": {
        id: "sergio_ramos",
        name: "라모스",
        rating: 94,
        position: "CB",
        nation: "Spain",
        nationFlag: "https://flagcdn.com/w40/es.png",
        club: "PARIS SAINT-GERMAIN",
        image: "player2/라모스.webp",
        rarity: "worldclass",
        description: "스페인과 유럽 무대를 호령한 투지의 상징이자 파리 생제르맹(PSG)을 빛낸 수비 사령관, 세르히오 라모스입니다. 압도적인 제공권과 강력한 대인 방어, 위기의 순간 승부를 가르는 클러치 헤더 득점력과 정교한 롱패스 빌드업을 갖춘 월드클래스 센터백입니다.",
        theme: {
            primary: "#000a20",
            secondary: "#4facfe",
            glow: "#00f2fe"
        },
        stats: {
            pac: 84,
            sho: 78,
            pas: 86,
            dri: 81,
            def: 95,
            phy: 95
        }
    },
    "super_lamine_yamal": {
        id: "super_lamine_yamal",
        name: "S라민야말",
        playerKey: "lamine_yamal",
        recordName: "라민 야말",
        rating: 95,
        position: "RW",
        nation: "Spain",
        nationFlag: "https://flagcdn.com/w40/es.png",
        club: "SPAIN",
        image: "player2/S라민야말.webp",
        rarity: "super",
        description: "스페인과 세계 무대의 정점에 우뚝 선 궁극의 천재 크랙, 슈퍼 라민 야말(S라민야말)입니다. 수비수들을 농락하는 신기의 왼발 드리블과 번개 같은 측면 돌파, 환상적인 감아차기 슈팅과 천재적인 킬패스로 빅매치의 승부를 지배하는 차세대 월드 넘버원 슈퍼스타입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 96,
            sho: 94,
            pas: 95,
            dri: 97,
            def: 46,
            phy: 78
        }
    },
    "super_buffon": {
        id: "super_buffon",
        name: "S부폰",
        rating: 96,
        position: "GK",
        nation: "Italy",
        nationFlag: "https://flagcdn.com/w40/it.png",
        club: "ITALY",
        image: "player2/S부폰.webp",
        rarity: "super",
        description: "이탈리아와 세계 축구 역사상 가장 위대한 전설의 수문장이자 2006 독일 월드컵 우승의 주역, 슈퍼 잔루이지 부폰(S부폰)입니다. 압도적인 반사신경과 신기에 가까운 선방 능력, 철벽 같은 박스 장악력과 카리스마 넘치는 수비 조율로 골문을 난공불락의 요새로 만드는 역대 최강 골키퍼입니다.",
        theme: {
            primary: "#14002e",
            secondary: "#ff007f",
            glow: "#00f2fe"
        },
        stats: {
            pac: 93,
            sho: 89,
            pas: 95,
            dri: 94,
            def: 98,
            phy: 94
        }
    }
};

// Ensure every card in the database defaults to normal rarity if not specified
Object.keys(CARDS_DATABASE).forEach(key => {
    if (!CARDS_DATABASE[key].rarity) {
        CARDS_DATABASE[key].rarity = "normal";
    }
});

// ==========================================================================
// CANONICAL PLAYER IDENTITY & RECORD UNIFICATION HELPERS
// ==========================================================================
const CANONICAL_PLAYER_ID_BY_NAME = {};
const CANONICAL_PLAYER_NAME_BY_KEY = {};
const CANONICAL_RARITY_PRIORITY = {
    super: 5,
    worldclass: 4,
    legend: 3,
    special: 2,
    normal: 1
};

function rebuildCanonicalPlayerIndex() {
    if (typeof CARDS_DATABASE === 'undefined' || !CARDS_DATABASE) return;
    Object.keys(CANONICAL_PLAYER_ID_BY_NAME).forEach(k => delete CANONICAL_PLAYER_ID_BY_NAME[k]);
    Object.keys(CANONICAL_PLAYER_NAME_BY_KEY).forEach(k => delete CANONICAL_PLAYER_NAME_BY_KEY[k]);

    Object.keys(CARDS_DATABASE).forEach(cardId => {
        const card = CARDS_DATABASE[cardId];
        if (!card) return;
        const canonicalId = card.playerKey || card.id || cardId;
        const canonicalName = card.recordName || card.name || canonicalId;

        if (!CANONICAL_PLAYER_NAME_BY_KEY[canonicalId] || card.recordName) {
            CANONICAL_PLAYER_NAME_BY_KEY[canonicalId] = canonicalName;
        }
        if (card.name && !CANONICAL_PLAYER_ID_BY_NAME[card.name]) {
            CANONICAL_PLAYER_ID_BY_NAME[card.name] = canonicalId;
        }
        if (card.recordName && !CANONICAL_PLAYER_ID_BY_NAME[card.recordName]) {
            CANONICAL_PLAYER_ID_BY_NAME[card.recordName] = canonicalId;
        }
    });
}
rebuildCanonicalPlayerIndex();

function getCanonicalPlayerId(cardIdOrName) {
    if (!cardIdOrName || typeof cardIdOrName !== 'string') return cardIdOrName || '';
    const key = cardIdOrName.trim();
    if (!key) return '';

    if (typeof CARDS_DATABASE !== 'undefined' && CARDS_DATABASE) {
        if (CARDS_DATABASE[key]) {
            const card = CARDS_DATABASE[key];
            return card.playerKey || card.id || key;
        }
        if (CANONICAL_PLAYER_NAME_BY_KEY[key]) {
            return key;
        }
        if (CANONICAL_PLAYER_ID_BY_NAME[key]) {
            return CANONICAL_PLAYER_ID_BY_NAME[key];
        }
        // 동적으로 추가된 테스트용/임시 CARDS_DATABASE 항목 대응
        const matchedKey = Object.keys(CARDS_DATABASE).find(id => {
            const c = CARDS_DATABASE[id];
            return c && (c.playerKey === key || c.name === key || c.recordName === key);
        });
        if (matchedKey) {
            const c = CARDS_DATABASE[matchedKey];
            return c.playerKey || c.id || matchedKey;
        }
    }
    return key;
}

function getCanonicalPlayerName(cardIdOrName, fallbackName) {
    const rawKey = (typeof cardIdOrName === 'string') ? cardIdOrName.trim() : '';
    const rawFallback = (typeof fallbackName === 'string') ? fallbackName.trim() : '';

    if (typeof CARDS_DATABASE !== 'undefined' && CARDS_DATABASE) {
        if (rawKey && CARDS_DATABASE[rawKey]) {
            const card = CARDS_DATABASE[rawKey];
            const cid = card.playerKey || card.id || rawKey;
            return card.recordName || CANONICAL_PLAYER_NAME_BY_KEY[cid] || card.name || rawFallback || rawKey;
        }
        if (rawKey && CANONICAL_PLAYER_NAME_BY_KEY[rawKey]) {
            return CANONICAL_PLAYER_NAME_BY_KEY[rawKey];
        }
        if (rawKey && CANONICAL_PLAYER_ID_BY_NAME[rawKey]) {
            const cid = CANONICAL_PLAYER_ID_BY_NAME[rawKey];
            return CANONICAL_PLAYER_NAME_BY_KEY[cid] || rawFallback || rawKey;
        }
        if (rawFallback && CANONICAL_PLAYER_ID_BY_NAME[rawFallback]) {
            const cid = CANONICAL_PLAYER_ID_BY_NAME[rawFallback];
            return CANONICAL_PLAYER_NAME_BY_KEY[cid] || rawFallback;
        }
        // 동적 카드(테스트 등) 폴백 조회
        const lookupKey = rawKey || rawFallback;
        if (lookupKey) {
            const matchedKey = Object.keys(CARDS_DATABASE).find(id => {
                const c = CARDS_DATABASE[id];
                return c && (id === lookupKey || c.playerKey === lookupKey || c.name === lookupKey || c.recordName === lookupKey);
            });
            if (matchedKey) {
                const c = CARDS_DATABASE[matchedKey];
                return c.recordName || c.name || rawFallback || rawKey;
            }
        }
    }
    return rawFallback || rawKey;
}

function isSamePlayer(cardIdA, cardIdB) {
    if (!cardIdA || !cardIdB) return false;
    const canonA = getCanonicalPlayerId(cardIdA);
    const canonB = getCanonicalPlayerId(cardIdB);
    return !!canonA && canonA === canonB;
}

function getCardPriorityScoreForDedup(cardId, deckObj) {
    const card = (typeof CARDS_DATABASE !== 'undefined' && CARDS_DATABASE) ? CARDS_DATABASE[cardId] : null;
    const deck = deckObj || (typeof playerDeck !== 'undefined' ? playerDeck : null);
    const deckItem = (deck && deck[cardId]) ? deck[cardId] : null;
    const baseRating = card ? (Number(card.rating) || 0) : 0;
    const awakening = deckItem ? (Number(deckItem.awakening) || 0) : 0;
    const pureAwakenedOvr = baseRating + awakening;
    let effectiveOvr = pureAwakenedOvr;
    if (typeof getAwakenedCard === 'function' && card) {
        try {
            const awkCard = getAwakenedCard(cardId, deck || undefined);
            if (awkCard && typeof awkCard.rating === 'number') {
                effectiveOvr = awkCard.rating;
            }
        } catch (e) { }
    }
    const rarityScore = card ? (CANONICAL_RARITY_PRIORITY[card.rarity] || 0) : 0;
    return { pureAwakenedOvr, effectiveOvr, baseRating, rarityScore };
}

function deduplicateSquadByPlayer(squadObj, deckObj, options = {}) {
    const result = { changed: false, removed: [] };
    if (!squadObj || typeof squadObj !== 'object') return result;

    const useNull = options.useNull === true;
    const groups = {};
    Object.keys(squadObj).forEach(slot => {
        const cardId = squadObj[slot];
        if (!cardId || typeof cardId !== 'string') return;
        const cid = getCanonicalPlayerId(cardId);
        if (!groups[cid]) groups[cid] = [];
        groups[cid].push({ slot, cardId, score: getCardPriorityScoreForDedup(cardId, deckObj) });
    });

    Object.keys(groups).forEach(cid => {
        const entries = groups[cid];
        if (entries.length <= 1) return;
        entries.sort((a, b) => {
            if (b.score.pureAwakenedOvr !== a.score.pureAwakenedOvr) return b.score.pureAwakenedOvr - a.score.pureAwakenedOvr;
            if (b.score.effectiveOvr !== a.score.effectiveOvr) return b.score.effectiveOvr - a.score.effectiveOvr;
            if (b.score.baseRating !== a.score.baseRating) return b.score.baseRating - a.score.baseRating;
            return b.score.rarityScore - a.score.rarityScore;
        });
        const kept = entries[0];
        for (let i = 1; i < entries.length; i++) {
            const drop = entries[i];
            if (useNull) {
                squadObj[drop.slot] = null;
            } else {
                delete squadObj[drop.slot];
            }
            result.changed = true;
            result.removed.push({
                slot: drop.slot,
                cardId: drop.cardId,
                keptSlot: kept.slot,
                keptCardId: kept.cardId,
                canonicalId: cid
            });
        }
    });

    return result;
}

function deduplicateBenchWithSquad(startingObj, benchObj, deckObj, allowedPositionsBySlot) {
    const result = { changed: false, removed: [] };
    if (!benchObj || typeof benchObj !== 'object') return result;

    const startingCanonIds = new Set();
    if (startingObj && typeof startingObj === 'object') {
        Object.values(startingObj).forEach(cardId => {
            if (cardId && typeof cardId === 'string') {
                startingCanonIds.add(getCanonicalPlayerId(cardId));
            }
        });
    }

    // 1. 선발과 중복되거나 슬롯 허용 포지션에 맞지 않는 후보 제거
    Object.keys(benchObj).forEach(slot => {
        const cardId = benchObj[slot];
        if (!cardId || typeof cardId !== 'string') {
            if (cardId !== undefined) {
                delete benchObj[slot];
                result.changed = true;
            }
            return;
        }
        const card = (typeof CARDS_DATABASE !== 'undefined' && CARDS_DATABASE) ? CARDS_DATABASE[cardId] : null;
        if (!card) {
            delete benchObj[slot];
            result.changed = true;
            result.removed.push({ slot, cardId, reason: 'invalid_card' });
            return;
        }
        if (allowedPositionsBySlot && allowedPositionsBySlot[slot]) {
            const allowed = allowedPositionsBySlot[slot];
            if (!allowed.includes(card.position)) {
                delete benchObj[slot];
                result.changed = true;
                result.removed.push({ slot, cardId, reason: 'position_mismatch' });
                return;
            }
        }
        const cid = getCanonicalPlayerId(cardId);
        if (startingCanonIds.has(cid)) {
            delete benchObj[slot];
            result.changed = true;
            result.removed.push({ slot, cardId, reason: 'duplicate_with_starting', canonicalId: cid });
        }
    });

    // 2. 벤치 내부 동일 선수 중복 시 최고 OVR 1장만 유지
    const benchDedup = deduplicateSquadByPlayer(benchObj, deckObj);
    if (benchDedup.changed) {
        result.changed = true;
        result.removed.push(...benchDedup.removed);
    }

    return result;
}

function mergePlayerGoalsMap(goalsMap) {
    const merged = {};
    let changed = false;
    if (!goalsMap || typeof goalsMap !== 'object') return { merged, changed };

    Object.entries(goalsMap).forEach(([pid, data]) => {
        const goals = (typeof data === 'number') ? data : (data && typeof data.goals === 'number' ? data.goals : 0);
        const rawName = (data && typeof data.name === 'string') ? data.name : '';
        const cid = getCanonicalPlayerId(pid);
        const cname = getCanonicalPlayerName(pid, rawName || pid);
        if (cid !== pid || (rawName && cname !== rawName) || merged[cid]) {
            changed = true;
        }
        if (!merged[cid]) {
            merged[cid] = { name: cname, goals: 0 };
        } else {
            merged[cid].name = cname;
        }
        merged[cid].goals += goals;
    });

    return { merged, changed };
}

function mergePlayerAssistsMap(assistsMap) {
    const merged = {};
    let changed = false;
    if (!assistsMap || typeof assistsMap !== 'object') return { merged, changed };

    Object.entries(assistsMap).forEach(([pid, data]) => {
        const assists = (typeof data === 'number') ? data : (data && typeof data.assists === 'number' ? data.assists : 0);
        const rawName = (data && typeof data.name === 'string') ? data.name : '';
        const cid = getCanonicalPlayerId(pid);
        const cname = getCanonicalPlayerName(pid, rawName || pid);
        if (cid !== pid || (rawName && cname !== rawName) || merged[cid]) {
            changed = true;
        }
        if (!merged[cid]) {
            merged[cid] = { name: cname, assists: 0 };
        } else {
            merged[cid].name = cname;
        }
        merged[cid].assists += assists;
    });

    return { merged, changed };
}

function mergeLeaguePlayerStatsMap(statsMap, userTeamId) {
    const merged = {};
    let changed = false;
    if (!statsMap || typeof statsMap !== 'object') return { merged, changed };

    Object.entries(statsMap).forEach(([pid, entry]) => {
        if (!entry || typeof entry !== 'object') return;
        const isUserPlayer = (userTeamId && entry.teamId === userTeamId) ||
            (typeof CARDS_DATABASE !== 'undefined' && CARDS_DATABASE && !!CARDS_DATABASE[pid]);
        const targetId = isUserPlayer ? getCanonicalPlayerId(pid) : pid;
        const targetName = isUserPlayer ? getCanonicalPlayerName(pid, entry.name) : entry.name;

        if (targetId !== pid || targetName !== entry.name || merged[targetId]) {
            changed = true;
        }
        if (!merged[targetId]) {
            merged[targetId] = {
                ...entry,
                id: targetId,
                name: targetName,
                goals: Number(entry.goals) || 0,
                assists: Number(entry.assists) || 0
            };
        } else {
            merged[targetId].name = targetName;
            merged[targetId].goals += (Number(entry.goals) || 0);
            merged[targetId].assists += (Number(entry.assists) || 0);
        }
    });

    return { merged, changed };
}

function mergeNameCountMap(countMap) {
    const merged = {};
    let changed = false;
    if (!countMap || typeof countMap !== 'object') return { merged, changed };

    Object.entries(countMap).forEach(([rawName, count]) => {
        const val = Number(count) || 0;
        const cname = getCanonicalPlayerName(rawName, rawName);
        if (cname !== rawName || merged[cname] !== undefined) {
            changed = true;
        }
        merged[cname] = (merged[cname] || 0) + val;
    });

    return { merged, changed };
}

function mergeTournamentStatArray(list, statField, userTeamId) {
    const result = [];
    const indexMap = {};
    let changed = false;
    if (!Array.isArray(list)) return { merged: result, changed };

    list.forEach(item => {
        if (!item || typeof item !== 'object') return;
        const isUser = userTeamId ? (item.teamId === userTeamId) : true;
        const normName = isUser ? getCanonicalPlayerName(item.name, item.name) : item.name;
        const mapKey = `${item.teamId || ''}::${normName}`;
        if (normName !== item.name || indexMap[mapKey] !== undefined) {
            changed = true;
        }
        if (indexMap[mapKey] === undefined) {
            const copy = { ...item, name: normName, [statField]: Number(item[statField]) || 0 };
            indexMap[mapKey] = result.length;
            result.push(copy);
        } else {
            result[indexMap[mapKey]][statField] += (Number(item[statField]) || 0);
        }
    });

    return { merged: result, changed };
}
