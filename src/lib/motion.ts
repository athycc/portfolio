const ease = [0.22, 1, 0.36, 1] as const;
export const motionTiming = {
  ease,
  cssEase: `cubic-bezier(${ease.join(",")})`,
  control: 0.25,
  content: 0.5,
  reveal: 0.75,
  pixel: 0.9,
  routeCover: 0.25,
  routeReveal: 0.4,
  stagger: 0.07,
};
