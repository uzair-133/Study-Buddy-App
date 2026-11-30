import React from 'react'

const StatsCard = ({ number, label, icon: Icon, iconClass = 'bg-violet/10 text-violet', loading = false }) => {
  return (
    <section>
      <div className="bg-white border border-line rounded-2xl p-4 flex items-center justify-between hover:-translate-y-0.5 hover:shadow-md hover:border-violet/40 transition-all duration-200">
        {loading ? (
          <div className="w-full animate-pulse space-y-2 py-1">
            <div className="h-7 w-12 bg-gray-200 rounded-md" />
            <div className="h-4 w-24 bg-gray-100 rounded-md" />
          </div>
        ) : (
          <>
            <div>
              <h1 className="font-semibold font-display text-2xl text-ink">{number}</h1>
              <p className="font-sans text-ink-soft text-sm mt-0.5">{label}</p>
            </div>
            {Icon && (
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
                <Icon size={20} />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default StatsCard
