const DRONE_SPRITES = ["near", "far", "signal", "scout", "patrol", "loiter"] as const;
const ROTORS = ["front-left", "front-right", "rear-left", "rear-right"] as const;

export function AsciiDroneBackground() {
  return (
    <div className="ascii-drone-background" aria-hidden="true" role="presentation">
      {DRONE_SPRITES.map((sprite) => (
        <span
          key={sprite}
          className={`ascii-drone-background__sprite ascii-drone-background__sprite--${sprite}`}
        >
          {ROTORS.map((rotor) => (
            <span
              key={rotor}
              className={`ascii-drone-background__rotor ascii-drone-background__rotor--${rotor}`}
            >
              <span className="ascii-drone-background__rotor-spin">
                <span className="ascii-drone-background__blade ascii-drone-background__blade--one">==&gt;</span>
                <span className="ascii-drone-background__blade ascii-drone-background__blade--two">==&gt;</span>
              </span>
              <span className="ascii-drone-background__hub">+</span>
            </span>
          ))}
          <span className="ascii-drone-background__strobe ascii-drone-background__strobe--port" />
          <span className="ascii-drone-background__strobe ascii-drone-background__strobe--starboard" />
        </span>
      ))}
    </div>
  );
}
