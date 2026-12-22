/** Layered vector artwork shared by the two Studio front pages. */
export function Landscape({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 1440 680"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="fjordSky" x2="0" y2="1">
          <stop stopColor="#0c2429" />
          <stop offset=".56" stopColor="#325452" />
          <stop offset="1" stopColor="#a4c8a4" />
        </linearGradient>
        <radialGradient id="fjordGlow">
          <stop stopColor="#ecf9b2" stopOpacity=".45" />
          <stop offset="1" stopColor="#bbd7a7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fjordShade">
          <stop stopColor="#071e1c" stopOpacity=".86" />
          <stop offset=".57" stopColor="#102e28" stopOpacity=".25" />
          <stop offset="1" stopColor="#0b241d" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fjordWater" x2="0" y2="1">
          <stop stopColor="#82ac90" />
          <stop offset="1" stopColor="#203e36" />
        </linearGradient>
      </defs>
      <path fill="url(#fjordSky)" d="M0 0H1440V680H0Z" />
      <circle fill="url(#fjordGlow)" cx="1050" cy="410" r="505" />
      <circle fill="#f4ffd3" opacity=".24" cx="1148" cy="308" r="106" />
      <path
        fill="#83a98e"
        d="M0 458 306 338 442 369 519 303 569 324 732 222 822 310 897 333 943 298 1086 391 1204 293 1359 335 1440 311V680H0Z"
      />
      <path
        fill="#d8e5bc"
        opacity=".6"
        d="M580 317 732 222 822 310 765 269 749 278 719 250 692 285 680 274Z"
      />
      <path
        fill="#568475"
        d="M0 424 146 369 297 380 434 291 553 385 688 338 803 374 926 309 986 357 1005 353 1123 421 1286 273 1332 282 1440 174V680H0Z"
      />
      <path
        fill="#3d695e"
        d="M0 292 206 354 303 322 527 453 589 401 693 426 788 374 913 451 983 432 1062 451 1153 376 1233 363 1370 242 1440 271V680H0Z"
      />
      <path
        fill="#254d44"
        d="M0 421 212 369 441 478 644 442 740 463 873 513 1013 516 1163 454 1260 411 1390 300 1440 292V680H0Z"
      />
      <path fill="url(#fjordWater)" d="M0 508H1440V680H0Z" />
      <path
        fill="#d8ebbb"
        opacity=".35"
        d="M799 513h177l-94 3zm38 10h117l-71 2zm44 12h133l-70 3zm-68 26h213l-110 3zm81 10h190l-134 2zm63 34h167l-67 2z"
      />
      <path
        fill="#18392f"
        d="M0 450 275 425 502 491 702 509 864 551 637 563 848 602 1110 662 1440 680H0ZM1440 375l-124 78-101 20-61 47-172 30 217 9-93 35 334-28Z"
      />
      <path
        fill="#0d2722"
        d="M0 520 187 530 293 575 525 608 847 680H0ZM1440 452l-67 45-68 20-45 79-254 84h434Z"
      />
      <rect width="1440" height="680" fill="url(#fjordShade)" />
    </svg>
  );
}
