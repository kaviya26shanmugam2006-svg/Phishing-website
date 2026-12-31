// Decorative rotating radar in the hero section (pure CSS animation).
export default function Radar() {
  return (
    <div className="radar" aria-hidden="true">
      <i style={{ top: 60, left: 200 }} /><i style={{ top: 190, left: 70, animationDelay: '1s' }} /><i style={{ top: 230, left: 215, animationDelay: '2s' }} />
    </div>
  )
}
