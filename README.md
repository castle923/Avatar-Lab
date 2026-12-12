# Avatar Lab · AI 데이터 아바타 저장소

**[index.html](index.html)을 두 번 클릭**하면 캡슐 실험실이 열립니다. 이 파일에 30종의 렌더러, 디자인에 맞춘 모션 450개, 글꼴, 아이콘, 배경이 들어 있습니다. 다른 PC로 이 파일 하나만 복사해도 저장소가 작동합니다.

![30개 모델을 코드로 렌더링한 결과](models-preview.png)

## 원하는 모델을 꺼내는 방법

1. **모델 라이브러리 → 전체 보기**에서 모델을 고릅니다. 키보드의 ← →로도 모델을 바꿀 수 있습니다. 별을 클릭하면 그 브라우저에서 즐겨찾기를 모아 볼 수 있습니다.
2. 캡슐 안에서 드래그로 회전합니다. 왼쪽 아래에서 일시 정지, 회전 초기화, 일곱 단계의 신호 경로 표시를 선택합니다. 운영체제의 동작 줄이기가 설정되어 있으면 **재생**을 누르세요. 확대 화면은 Esc로 닫습니다.
3. 반응 상태를 선택한 다음 바로 아래의 **모션** 세 가지 중 하나를 고릅니다. 다른 모델을 선택해도 같은 상태를 유지합니다. 모션 번호는 모델과 상태별로 각각 기억합니다. 색상과 속도를 조절합니다. **릴스 색상**은 모델 02~09를 영상과 가까운 장밋빛으로 바꿉니다. **초기화**는 현재 모델의 기본값을 복원합니다.
4. 원하는 모습에서 **코드 가져오기**를 누르세요. 그 순간의 모델 시간, 상태별 경과 시간, 드래그 회전 각도, 빛의 강도, 재생 및 정지 상태를 캡처합니다. 선택한 색상, 속도, 상태별 모션과 경로 표시 설정도 반영됩니다. 다른 탭을 오가도 같은 시점을 사용합니다. 저장소를 새로 열면 즐겨찾기 외의 설정은 기본값으로 돌아갑니다.
5. **캡슐 배경과 제어판 포함**은 기본으로 선택됩니다. 원하는 모델 하나와 캡슐, 상태 및 모션 선택, 색상, 속도, 재생, 회전 초기화, 경로 표시, 확대, 마이크 제어를 한 파일에 담습니다. 해제하면 단독 HTML에는 아바타와 작은 재생·마이크 버튼만 남습니다. 저장소 오른쪽의 빠른 다운로드 버튼은 캡슐이 포함된 HTML을 바로 저장합니다.
6. **마이크 자동 연결**은 저장소에서 마이크를 쓰는 중에 내보내기를 열면 선택됩니다. 직접 켜고 끌 수도 있습니다. 실행 미리보기는 저장한 장면으로 시작하고 자동으로 마이크를 켜지 않습니다. 미리보기에서 변경한 설정은 원본과 저장 코드에 반영되지 않습니다.
7. **단독 HTML → 파일 저장**을 누르면 다른 PC에서도 그 파일 하나로 실행할 수 있습니다. 일시 정지 상태로 내보냈으면 파일을 연 뒤 재생을 누르세요. JS를 사용할 때는 같은 설정에서 **JS 모듈**과 **연결 예제**를 둘 다 저장해야 합니다.

### 단독 실행 예시

[회전한 사막여우의 정지 장면 열기](examples/fennec.html)에서 재생을 누르세요. 웹 앱용 [JS 모듈](examples/fennec.mjs)과 [연결 예제](examples/fennec-example.html)도 같은 장면에서 시작합니다. `models/`의 기본 파일은 개별 캔버스용 경량 버전입니다. 설정한 시점과 캡슐 배경이 필요하면 [저장소](index.html)의 **코드 가져오기**를 사용하세요.

## 반응 상태와 모션

![모델별 대기, 듣기, 생각, 말하기, 글 작성 예시](motion-demo.gif)

각 모델은 상태 5개에 동작이 3가지씩 있습니다. **[모델별 모션 목록](MOTIONS.md)**에 30종의 모션 이름과 순서를 정리했습니다. [RIBBON의 15가지 움직임](motions-preview.png)에서 행은 모션 번호, 열은 반응 상태입니다.

| 반응 상태 | mode | 모델별 표현 예시 |
|---|---|---|
| 대기 | `idle` | MORPHO는 날개를 접고, LOTUS는 봉오리를 오므립니다. |
| 듣기 | `listening` | FENNEC의 귀가 소리를 따라 움직이고, BANYAN은 뿌리에서 빛을 빨아들입니다. |
| 생각 | `thinking` | RIBBON은 띠를 엮고, TESSERACT는 입방체 안팎을 뒤집습니다. |
| 말하기 | `speaking` | COMPANION은 입 모양을 바꾸고, PULSAR는 양극에서 빛을 내보냅니다. |
| 글 작성 | `writing` | MEDUSA는 촉수로 붓질하고, STRATA는 원판에 한 줄씩 써 내려갑니다. |

**상태별 비교 이미지**에서 왼쪽부터 대기, 듣기, 생각, 말하기, 글 작성의 1번 동작을 볼 수 있습니다.

[01~06](states-1.png) · [07~12](states-2.png) · [13~18](states-3.png) · [19~24](states-4.png) · [25~30](states-5.png)

글 작성은 응답 작성 중임을 나타내는 모션입니다. 실제 대화 내용을 화면에 옮기지 않습니다. 앱에서 첫 토큰을 받을 때 `avatar.set({mode:'writing',motion:2})`를 호출하고, 완료 시 `avatar.set({mode:'idle'})`로 돌아오면 됩니다.

## 새로 만든 12종

**신규 12**를 누르면 아래 12종만 보입니다. 다시 누르면 30종 전체 목록으로 돌아갑니다. 이번에 추가한 모델은 기존 18종의 렌더링 방식을 활용한 독자 디자인입니다.

| 번호 | 단독 실행 | 프로젝트용 모듈 | 구조 |
|---|---|---|---|
| 19 | [LOTUS](models/lotus.html) | [lotus.mjs](models/lotus.mjs) | 세 겹의 빛나는 연꽃 |
| 20 | [MEDUSA](models/medusa.html) | [medusa.mjs](models/medusa.mjs) | 파동을 따라 헤엄치는 해파리 |
| 21 | [MORPHO](models/morpho.html) | [morpho.mjs](models/morpho.mjs) | 날개맥이 빛나는 나비 |
| 22 | [BANYAN](models/banyan.html) | [banyan.mjs](models/banyan.mjs) | 신경망 형태의 나무와 뿌리 |
| 23 | [TESSERACT](models/tesseract.html) | [tesseract.mjs](models/tesseract.mjs) | 네 번째 축을 따라 회전하는 초입방체 |
| 24 | [KNOT](models/knot.html) | [knot.mjs](models/knot.mjs) | 광섬유로 엮은 삼엽매듭 |
| 25 | [DUPLEX](models/duplex.html) | [duplex.mjs](models/duplex.mjs) | 두 가닥의 나선 사이를 오가는 신호 |
| 26 | [PRISM](models/prism.html) | [prism.mjs](models/prism.mjs) | 중앙의 수정과 주변의 작은 결정 |
| 27 | [ECLIPSE](models/eclipse.html) | [eclipse.mjs](models/eclipse.mjs) | 검은 구체와 휘어진 빛의 원반 |
| 28 | [PULSAR](models/pulsar.html) | [pulsar.mjs](models/pulsar.mjs) | 자기력선과 양극의 빛줄기 |
| 29 | [IRIS](models/iris.html) | [iris.mjs](models/iris.mjs) | 광섬유 홍채와 조리개 |
| 30 | [FENNEC](models/fennec.html) | [fennec.mjs](models/fennec.mjs) | 입체 삼각망으로 만든 사막여우 |

## 영상에서 확인한 모델

참고한 영상은 [@tonythetechie의 인스타그램 릴스](https://www.instagram.com/reel/DfUXP2LSU_-/)입니다. 약 00분 38초부터 00분 55초까지의 목록, 중반부의 개별 시연과 마지막 목록에서 모델 이름과 형태를 확인했습니다. 첫 번째는 영상의 ORIGINAL K.A.R.A입니다. 아래 코드는 화면에서 본 형상과 움직임을 바탕으로 새로 작성했습니다. 원작자가 배포한 코드나 학습된 AI 가중치는 포함하지 않습니다. 일부 모델의 기본색은 구분을 돕기 위해 변경했습니다. 입자 개수, 궤적, 눈동자와 빛의 반응은 독립적으로 설계한 근사치입니다.

| 번호 | 단독 실행 | 프로젝트용 모듈 | 구조 |
|---|---|---|---|
| 01 | [K.A.R.A](models/kara.html) | [kara.mjs](models/kara.mjs) | 다층 신경망과 회전 고리 |
| 02 | [SHELLS](models/shells.html) | [shells.mjs](models/shells.mjs) | 중심으로 수렴하는 동심 구면 |
| 03 | [STRATA](models/strata.html) | [strata.mjs](models/strata.mjs) | 수평층에서 아래로 전달되는 신호 |
| 04 | [GEODESIC](models/geodesic.html) | [geodesic.mjs](models/geodesic.mjs) | 정이십면체를 분할한 구면 격자 |
| 05 | [COLUMNS](models/columns.html) | [columns.mjs](models/columns.mjs) | 방사형 빛의 기둥 |
| 06 | [ORBITS](models/orbits.html) | [orbits.mjs](models/orbits.mjs) | 서로 기울기가 다른 일곱 궤도 |
| 07 | [HELIX](models/helix.html) | [helix.mjs](models/helix.mjs) | 원뿔을 따라 감기는 나선 |
| 08 | [NEBULA](models/nebula.html) | [nebula.mjs](models/nebula.mjs) | 빛줄기와 별 구름 |
| 09 | [CORTEX](models/cortex.html) | [cortex.mjs](models/cortex.mjs) | 주름진 두 반구와 신경 다리 |
| 10 | [RIBBON](models/ribbon.html) | [ribbon.mjs](models/ribbon.mjs) | 반투명 리본과 작은 코어 |
| 11 | [SHARDS](models/shards.html) | [shards.mjs](models/shards.mjs) | 이중 유리 구와 사각 파편 |
| 12 | [CIRCUIT](models/circuit.html) | [circuit.mjs](models/circuit.mjs) | 구면 회로와 이동하는 신호 |
| 13 | [MEMBRANE](models/membrane.html) | [membrane.mjs](models/membrane.mjs) | 변형되는 푸른 막 |
| 14 | [LATTICE](models/lattice.html) | [lattice.mjs](models/lattice.mjs) | 분리된 삼각형 골조 |
| 15 | [FLUID](models/fluid.html) | [fluid.mjs](models/fluid.mjs) | 유체 형태의 곡선 |
| 16 | [AURA](models/aura.html) | [aura.mjs](models/aura.mjs) | 일곱 가지 빛의 궤적 |
| 17 | [SWARM](models/swarm.html) | [swarm.mjs](models/swarm.mjs) | 움직이는 삼각 패널 |
| 18 | [COMPANION](models/companion.html) | [companion.mjs](models/companion.mjs) | 시선과 눈 깜빡임에 반응하는 구체 |

## 웹 앱에서 사용하기

선택한 모델의 `.mjs` 파일 하나와 **연결 예제**를 같은 폴더에 저장하세요. ES 모듈은 웹 서버가 필요합니다. 아래 예제는 이 프로젝트의 루트에서 RIBBON을 불러옵니다. 캔버스 자체는 배경이 투명합니다.

```html
<canvas id="face" style="width:320px;height:320px;touch-action:none;background:#070b12"></canvas>
<script type="module">
  import { mountAvatar, motionLabels } from './models/ribbon.mjs';
  // motionLabels.writing[1]은 RIBBON의 글 작성 2번 동작인 ‘양방향 직조’입니다.
  const avatar = mountAvatar(document.querySelector('#face'), {speed:1.2});
  avatar.set({mode:'listening'});
  // 예를 들어 음성 재생을 시작할 때 다음과 같이 상태를 바꿉니다.
  avatar.set({mode:'speaking', level:0.75});
  // 음성 재생이 끝나면 다음과 같이 자동 반응으로 되돌립니다.
  // avatar.set({mode:'idle', level:null});
  // 화면에서 제거할 때 avatar.destroy()를 호출합니다.
</script>
```

- 캡슐을 포함해 내보낸 JS의 `mountPlayer(document.getElementById('player'))`는 해당 요소 안에 제어판까지 넣습니다. `mountAvatar(canvas)`는 자신의 UI에 캔버스만 넣을 때 사용하세요. 두 함수 모두 재생 및 마이크 API를 지원합니다.
- `avatar.snapshot()`은 현재 `time`, `phase`, `yaw`, `pitch`, `energy`, `boost`, `autoplay`를 반환합니다. 다른 곳에 같은 장면을 만들 때 같은 모델 설정과 함께 넘기세요. 저장한 설정 중 재생 여부만 바꾸려면 `mountAvatar(canvas, {autoplay:true})`처럼 지정하세요.
- 모듈에서 `motionLabels[mode][motion-1]`로 현재 모델에 맞는 동작 이름을 가져올 수 있습니다. 단독 HTML에도 같은 이름표가 들어 있습니다.
- `mode`는 `idle`, `listening`, `thinking`, `speaking`, `writing` 중 하나이며 `motion`은 1~3입니다. 모션을 생략하면 해당 상태에서 마지막으로 고른 동작을 사용합니다. `color`는 `#RRGGBB` 형식이며 저장소의 속도 조절 범위는 0.2~2배입니다.
- `level`에 0~1 사이의 음량 또는 이벤트 강도를 넣습니다. 값이 바뀔 때마다 `avatar.set({level:값})`을 호출합니다. `null`은 상태별 자동 파동으로 복귀합니다.
- `avatar.set({labels:true,layers:{inputs:0.4,appraisal:0.6,clocks:0.5,state:0.3,schedulers:0.7,stack:0.4,outputs:1}})`로 일곱 신호의 밝기를 지정할 수 있습니다. 생략한 단계는 시뮬레이션 값입니다. 새 `layers` 객체는 이전 단계를 일괄 교체합니다.
- `pause()`, `play()`, `resetView()`, `destroy()`를 지원합니다. 저장소와 모델은 기본으로 AI 서버에 접속하지 않습니다. 상태와 데이터의 의미는 연결한 앱에서 결정합니다.
- **마이크 연결**은 저장소와 내보낸 모델 모두에서 브라우저 권한을 받아 작동합니다. 음량만 계산하고 소리나 사용 권한을 파일에 저장하지 않습니다. 자동 연결을 선택한 파일은 재생 시 연결을 시도합니다. 브라우저에서 막히면 **마이크 연결**을 직접 누르거나 HTTPS 또는 localhost에서 여세요. 연결을 해제하거나 일시 정지, 탭 숨김, 페이지 이탈, `destroy()` 시 장치 사용을 종료합니다. 새로 들어오는 음량에 따라 이어지는 동작은 달라질 수 있습니다.
- JS에서 직접 요청할 때는 버튼 클릭 시 `await avatar.connectMic()`를 사용하고, 종료할 때 `avatar.disconnectMic()`를 사용하세요. `{autoMic:false}`를 넘기면 저장한 자동 연결을 끌 수 있습니다. 마이크 권한은 기기와 브라우저에 따라 별도로 허용해야 합니다.

## 개발 및 검증

완성 파일 사용에는 별도 설치가 필요 없습니다. 수정 후 다시 빌드할 때만 아래 명령을 실행합니다.

```powershell
npm install
npm run build
npm test
```

- `src/`의 모델별 그래픽 함수는 `mode`, `motion`, `phase`(상태에 들어온 뒤 속도를 적용한 경과 초), `t`(모델 시간), `e`(반응 강도)를 받아 형상을 그립니다. `src/motions-*.json`에는 한글 모션 이름을 상태 순서대로 넣습니다. `build.mjs`가 `index.html`, `MOTIONS.md`와 `models/`의 60개 파일을 새로 만듭니다. 내보낸 파일을 직접 편집했다면 재빌드 전에 다른 이름으로 보관하세요.
- `tests/parity.mjs`는 450개 조합에 대해 회전, 경과 시간, 일시 정지와 재생 복원을 검사합니다. `tests/mic.mjs`와 `tests/player-mic.mjs`는 모의 장치로 자동 연결과 거부, 취소, 재시도, 음량 전달, 자원 해제를 확인합니다.
- `tests/render.mjs`는 Canvas에서 단독 HTML과 모듈의 결과 일치, 450개 조합의 프레임 변화, 입력 강도를 고정했을 때 모델별 15개 동작의 화면 차이, 드래그 및 해제를 검사하고 미리보기 이미지 8장을 만듭니다. FFmpeg가 설치된 PC에서는 `node tests/preview.mjs`로 모션 예시 GIF도 다시 만들 수 있습니다.
- 이 폴더에서 `python -m http.server 47189 --bind 127.0.0.1`을 실행한 뒤 [브라우저 렌더링 검사](http://127.0.0.1:47189/tests/browser.html)를 열면 60개 파일에서 실제 픽셀이 그려지는지 확인할 수 있습니다. [내보내기 통합 검사](http://127.0.0.1:47189/tests/exports.html)에서는 캡슐이 포함된 30종의 HTML과 연결 예제를 직접 열어 정지 화면과 제어판을 비교합니다. 서버는 Ctrl+C로 종료합니다.
- 캡슐 배경은 내장 이미지 생성 도구로 만들었습니다. [배경 원본](assets/chamber.png)과 [제작 프롬프트](assets/chamber-prompt.txt)를 포함합니다. 저장소와 내보낸 캡슐은 [동일한 WebP 배경](assets/chamber-export.webp)을 사용합니다. 저장소 글꼴은 Pretendard, Orbitron, Manrope이며 내보낸 제어판은 파일 크기를 줄이기 위해 기기의 시스템 글꼴을 사용합니다. 아이콘은 Lucide입니다. 각 라이선스는 `assets/` 및 단독 저장소 HTML에 들어 있습니다.
