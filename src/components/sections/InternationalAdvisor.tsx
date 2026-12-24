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

const scientificLeadership = [
  {
    id: 'sergey-yakovenko',
    name: 'Sergey Yakovenko, PhD',
    image: '/images/team/sergey-yakovenko.jpg',
    en: [
      'Owner of Advanced Fertility Center Cancún',
      'International Scientific Director',
      'Founder & CEO of AltraVita IVF Clinic',
      'Associate Professor at Moscow State University',
    ],
    es: [
      'Propietario de Advanced Fertility Center Cancún',
      'Director científico internacional',
      'Fundador y director general de AltraVita IVF Clinic',
      'Profesor asociado de la Universidad Estatal de Moscú',
    ],
  },
  {
    id: 'valentina-apryshko',
    name: 'Valentina Apryshko, PhD',
    image: '/images/team/valentina-apryshko.png',
    en: [
      'Senior International Embryology Supervisor',
      'Head of the Embryology Laboratory at AltraVita IVF Clinic',
    ],
    es: [
      'Supervisora internacional sénior de embriología',
      'Jefa del Laboratorio de Embriología de AltraVita IVF Clinic',
    ],
  },
];

function ProfileCard({ id, name, image, roles, bio }: {
  id: string;
  name: string;
  image: string;
  roles: string[];
  bio?: string;
}) {
  return (
    <article id={id} className="not-prose scroll-mt-28 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm sm:flex sm:items-center">
      <div className="relative aspect-[3/4] shrink-0 bg-slate-100 sm:w-56">
        <Image
          src={image}
          alt={name}
          fill
          sizes="(min-width: 640px) 224px, 100vw"
          className="object-cover object-top"
        />
      </div>
      <div className="p-6 sm:p-8">
        <h3 className="mb-2 font-serif text-xl text-brand-violet">{name}</h3>
        {roles.map((role, index) => (
          <p key={role} className={index === 0 ? 'font-medium text-slate-700' : 'mt-1 text-slate-600'}>
            {role}
          </p>
        ))}
        {bio && <p className="mt-4 leading-relaxed text-slate-600">{bio}</p>}
      </div>
    </article>
  );
}

export default function InternationalAdvisor({ locale }: { locale: 'en' | 'es' }) {
  const advisor = internationalAdvisor[locale];

  return (
    <>
      <section className="mb-16" aria-labelledby="international-scientific-leadership">
        <h2 id="international-scientific-leadership" className="scroll-mt-28 text-2xl font-serif text-brand-violet mb-8">
          {locale === 'es' ? 'Dirección científica internacional' : 'International Scientific Leadership'}
        </h2>
        <div className="space-y-6">
          {scientificLeadership.map((person) => (
            <ProfileCard
              key={person.id}
              id={person.id}
              name={person.name}
              image={person.image}
              roles={person[locale]}
            />
          ))}
        </div>
      </section>

      <section className="mb-16" aria-labelledby="international-clinical-advisory">
        <h2 id="international-clinical-advisory" className="text-2xl font-serif text-brand-violet mb-8">
          {advisor.heading}
        </h2>
        <ProfileCard
          id="victoria-dementeva"
          name={advisor.name}
          image={internationalAdvisor.image}
          roles={[advisor.role, advisor.specialty]}
          bio={advisor.bio}
        />
      </section>
    </>
  );
}
