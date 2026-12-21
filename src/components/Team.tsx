import founderPhoto from '../assets/founder_james.png'
import teamPhoto from '../assets/team_photo.jpg'
import './Team.css'

export function Team() {
  return (
    <section id="team" className="band light flush-top" aria-labelledby="team-title">
      <div className="wrap">
        <p className="eyebrow reveal">The people behind Aoni</p>
        <h2 id="team-title" className="display d-l section-title reveal">
          A small team building for the long run.
        </h2>
        <div className="team">
          <article className="founder reveal">
            <img src={founderPhoto} alt="Edokpayi Omorodion James" width={120} height={120} loading="lazy" />
            <div>
              <h3>Edokpayi Omorodion James</h3>
              <p className="role">Founder &amp; CEO</p>
              <p>
                A registered radiographer and model who brings creative flair to practical problem-solving. James started
                Aoni to build technology that works for everyday Nigerians.
              </p>
            </div>
          </article>
          <div className="tile wide group reveal">
            <img src={teamPhoto} alt="The Aoni team collaborating" loading="lazy" decoding="async" />
            <div className="cap">
              <b>Engineering · Operations · Design · Legal</b>
              <span>A multidisciplinary team working across Nigeria, from field operations to software and hardware.</span>
            </div>
          </div>
        </div>
        <p className="statement ambition reveal">
          Our ambition:{' '}
          <span>build a trusted Nigerian company capable of creating valuable solutions across many sectors.</span>
        </p>
      </div>
    </section>
  )
}
