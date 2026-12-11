/**
 * About page (DESIGN.md route table, section 13). Credits, fonts and
 * licence precis. Expanded once the Canva artwork and fonts (section 9)
 * are in and their licences are known.
 */
export default function About() {
  return (
    <div className="page">
      <section className="panel panel--reading">
        <img src="/college-logo.png" alt="Exeter College" height="80" width="196" className="about-logo" />
        <h1>About Operation Permafrost</h1>
        <p>
          Built for T-Level Digital Software Development students at Exeter College, by the Faculty of
          Cybersecurity and Information Technologies.
        </p>
        <p>
          Released under{' '}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
            Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)
          </a>
          . You may share and adapt this work with credit, for non-commercial use only, and any adaptation must
          carry the same licence.
        </p>
        <p className="field-hint">
          Artwork, once added from Canva, is excluded from this licence: all rights reserved to the respective
          owners, used under the Canva Content License Agreement (DESIGN.md 9.2, 13).
        </p>
        <img
          src="/CC_BY_NC_SA.png"
          alt="Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International licence badge"
          height="31"
        />
      </section>
    </div>
  )
}
