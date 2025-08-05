import { useState, useEffect } from "react";

const RoPEDemo = () => {
  const [text, setText] = useState("The cat sat on the mat");
  const [embeddingDim, setEmbeddingDim] = useState(8);
  const [numHeads, setNumHeads] = useState(4);
  const [thetaBase, setThetaBase] = useState(10000);
  const [vectors, setVectors] = useState({});

  const tokens = text.trim().split(" ").filter(Boolean);

  const applyRoPE = (position, dim, theta) => {
    const halfDim = dim / 2;
    const angles = Array.from(
      { length: halfDim },
      (_, i) => position * Math.pow(theta, -2 * i / dim)
    );
    const sin = angles.map(Math.sin);
    const cos = angles.map(Math.cos);
    return cos.map((c, i) => [c, sin[i]]).flat();
  };

  const generateVectors = () => {
    const dimPerHead = embeddingDim / numHeads;
    const headVecs = {};

    for (let head = 0; head < numHeads; head++) {
      headVecs[`head_${head + 1}`] = {};
      const scaledTheta = thetaBase * Math.pow(2, head);
      tokens.forEach((word, pos) => {
        headVecs[`head_${head + 1}`][`${word}_${pos}`] = applyRoPE(
          pos,
          dimPerHead,
          scaledTheta
        );
      });
    }

    setVectors(headVecs);
  };

  useEffect(() => {
    generateVectors();
  }, [text, embeddingDim, numHeads, thetaBase]);

  return (
    <div>
      <h2>RoPE Embedding Viewer</h2>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} cols={50} />
      <br />

      <label>Embedding Dim: {embeddingDim}</label>
      <input
        type="range"
        min="2"
        max="32"
        step="2"
        value={embeddingDim}
        onChange={(e) => setEmbeddingDim(parseInt(e.target.value))}
      />
      <br />

      <label>Heads: {numHeads}</label>
      <input
        type="range"
        min="1"
        max={embeddingDim}
        step="1"
        value={numHeads}
        onChange={(e) => setNumHeads(parseInt(e.target.value))}
      />
      <br />

      <label>θ Base: {thetaBase}</label>
      <input
        type="range"
        min="10"
        max="100000"
        step="10"
        value={thetaBase}
        onChange={(e) => setThetaBase(parseInt(e.target.value))}
      />
      <br />

      {Object.entries(vectors).map(([head, map]) => (
        <div key={head}>
          <h3>{head}</h3>
          <table border={1}>
            <thead>
              <tr>
                <td>Token</td>
                <td>Vector (preview)</td>
              </tr>
            </thead>
            <tbody>
              {Object.entries(map).map(([label, vec]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td>
                    {vec.slice(0, 8).map((v, i) => (
                      <span key={i} style={{
                        display: "inline-block",
                        width: "24px",
                        textAlign: "center",
                        backgroundColor: `rgba(100,100,255,${Math.min(Math.abs(v) / 2, 1)})`,
                        color: Math.abs(v) > 0.7 ? "white" : "black",
                        margin: "1px"
                      }}>{v.toFixed(1)}</span>
                    ))}
                    ...
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <h3>JSON Debug Output</h3>
      <pre style={{ maxHeight: "400px", overflowY: "scroll" }}>
        {JSON.stringify(vectors, null, 2)}
      </pre>
    </div>
  );
};

export default RoPEDemo;
