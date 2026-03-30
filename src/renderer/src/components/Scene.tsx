export default function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene__sky" />
      <div className="scene__window-frame">
        <span className="scene__sun" />
      </div>
      <div className="scene__shelf">
        <span className="scene__plant" />
        <span className="scene__photo" />
      </div>
      <div className="scene__desk">
        <span className="scene__desk-shadow" />
      </div>
      <div className="scene__rug" />
    </div>
  )
}
