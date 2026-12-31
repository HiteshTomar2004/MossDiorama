import { resumeData } from '../../data/resumeData'

export function ClubList() {
  return (
    <div>
      <div className="mb-4 text-sm">GGSIPU · East Delhi Campus</div>
      {resumeData.clubs.map(club => (
        <p key={club.name} className="mb-4">
          <strong>{club.name}</strong>
          <span className="block">{club.role} · {club.period}</span>
          {club.description && <span className="mt-1 block">{club.description}</span>}
        </p>
      ))}
    </div>
  )
}

export function AchievementList() {
  return (
    <div>
      {resumeData.achievements.map(item => (
        <p key={item.title} className="mb-4">
          <strong className="block">{item.title}</strong>
          {item.description}
          {item.context && <span className="mt-2 block">{item.context}</span>}
          {item.source && (
            <a className="mt-1 inline-block underline underline-offset-4" href={item.source} target="_blank" rel="noreferrer">
              Siemens event recap ↗
            </a>
          )}
        </p>
      ))}
      <strong>Certifications</strong>
      <ul className="list-disc pl-5">
        {resumeData.certifications.map(course => <li key={course}>{course}</li>)}
      </ul>
    </div>
  )
}
