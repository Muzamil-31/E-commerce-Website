import "./LogoLoop.css";

function LogoLoop({ logos, logoHeight = 60, gap = 90 }) {
  return (
    <div className="logo-loop">
      <div
        className="logo-track"
        style={{
          "--logo-height": `${logoHeight}px`,
          "--logo-gap": `${gap}px`,
        }}
      >
        {[...logos, ...logos].map((logo, index) => (
          <div
            key={`${logo.title}-${index}`}
            className="logo-item"
            style={{
              "--brand-color": logo.hoverColor,
            }}
            title={logo.title}
            aria-hidden={index >= logos.length}
          >
            {logo.node || (
              <img src={logo.src} alt={logo.alt} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default LogoLoop;