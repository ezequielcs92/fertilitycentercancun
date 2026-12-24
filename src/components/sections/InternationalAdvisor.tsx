import Image from 'next/image';

export const internationalAdvisor = {
  image: '/images/team/victoria-dementeva.webp',
  en: {
    heading: 'International Clinical Advisory',
    name: 'Dr. Victoria Dementeva, PhD',
    role: 'Senior International Clinical Advisor in Reproductive Medicine',
    specialty: 'Senior Fertility Specialist, Obstetrician and Gynecologist',
    bio: 'Dr. Dementeva provides expert clinical guidance and methodological support to the AFCC fertility team, with a particular focus on IVF treatment strategies, ovarian stimulation protocols and personalised treatment approaches.',
  },
  es: {
    heading: 'Asesoría clínica internacional',
    name: 'Dra. Victoria Dementeva, PhD',
    role: 'Asesora clínica internacional sénior en medicina reproductiva',
    specialty: 'Especialista sénior en fertilidad, ginecóloga y obstetra',
    bio: 'La Dra. Dementeva brinda asesoramiento clínico especializado y apoyo metodológico al equipo de fertilidad de AFCC, con especial énfasis en las estrategias de tratamiento con fertilización in vitro (FIV), los protocolos de estimulación ovárica y los enfoques terapéuticos personalizados.',
  },
};

export default function InternationalAdvisor({ locale }: { locale: 'en' | 'es' }) {
  const advisor = internationalAdvisor[locale];

  return (
    <section className="mb-16" aria-labelledby="international-clinical-advisory">
      <h2 id="international-clinical-advisory" className="text-2xl font-serif text-brand-violet mb-8">
        {advisor.heading}
      </h2>
      <article className="not-prose overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm sm:flex sm:items-center">
        <div className="relative aspect-[3/4] shrink-0 bg-slate-100 sm:w-56">
          <Image
            src={internationalAdvisor.image}
            alt={advisor.name}
            fill
            sizes="(min-width: 640px) 224px, 100vw"
            className="object-cover object-top"
          />
        </div>
        <div className="p-6 sm:p-8">
          <h3 className="mb-2 font-serif text-xl text-brand-violet">{advisor.name}</h3>
          <p className="font-medium text-slate-700">{advisor.role}</p>
          <p className="mt-1 text-slate-600">{advisor.specialty}</p>
          <p className="mt-4 leading-relaxed text-slate-600">{advisor.bio}</p>
        </div>
      </article>
    </section>
  );
}
