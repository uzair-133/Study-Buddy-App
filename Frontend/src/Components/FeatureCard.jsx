const FeatureCard = ({ icon: Icon, iconColor, bgColor, heading, para, delay = 0 }) => {
  return (
    <div
      data-aos="fade-up"
      data-aos-delay={delay}
      className="bg-paper-raised border border-line rounded-2xl p-5 hover:-translate-y-1.5 hover:shadow-lg hover:shadow-violet/10 hover:border-violet/40 transition-all duration-200"
    >
      <div className={`w-10 h-10 rounded-xl ${bgColor} flex items-center justify-center mb-4`}>
        <Icon className={iconColor} size={20} />
      </div>
      <h1 className="text-ink font-display text-[18px] font-semibold pt-1">{heading}</h1>
      <p className="pt-3 pb-1 font-sans text-sm text-ink-soft leading-relaxed">{para}</p>
    </div>
  )
}

export default FeatureCard
