export function ContactLabel({ phoneLabel }: { phoneLabel: string }) {
  return <><span className="hidden desktop:inline">Get in touch</span><span className="desktop:hidden">{phoneLabel}</span></>;
}
