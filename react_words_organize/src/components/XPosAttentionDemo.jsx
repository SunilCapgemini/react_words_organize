import { useState, useEffect } from "react";
import { colors } from "../utils/colors";
const { r, g, b } = colors;

const XPosAttentionDemo = () => {
  const [text, setText] = useState("The cat sat on the mat");
  const [vocab, setVocab] = useState({});
  const [embeddingDim, setEmbeddingDim] = useState(8);
  const [numHeads, setNumHeads] = useState(4);
  const [thetaBase, setThetaBase] = useState(10000);
  const [xposAlpha, setXposAlpha] = useState(1.1);
  const [dataLog, setDataLog] = useState({});

  const tokenize = (text) => text.trim().split(" ").filter(Boolean);

  const generateEmbeddings = (tokens) =>
    tokens.map(() =>
      Array.from({ length: embeddingDim }, () => Math.random())
    );

  const createProjectionMatrix = (dim, headDim) =>
    Array.from({ length: dim }, () =>
      Array.from({ length: headDim }, () => Math.random())
    );

  const matMul = (vectors, weights) =>
    vectors.map((vec) =>
      weights[0].map((_, j) =>
        vec.reduce((sum, val, i) => sum + val * weights[i][j], 0)
      )
    );

  const applyXPos = (position, dim, base, alpha, vec) => {
    const halfDim = dim / 2;
    const angles = Array.from(
      { length: halfDim },
      (_, i) => position * Math.pow(base, -2 * i / dim)
    );
    const sin = angles.map(Math.sin);
    const cos = angles.map(Math.cos);
    const scale = Array.from(
      { length: halfDim },
      (_, i) => Math.exp((i / dim) * Math.log(alpha))
    );
    const rope = cos.map((c, i) => [c * scale[i], sin[i] * scale[i]]).flat();
    return vec.map((v, i) => v * rope[i % rope.length]);
  };

  const tokens = tokenize(text);
  console.log(tokens);

  useEffect(() => {
    const vocabMap = {};
    tokens.forEach((word) => {
      if (!vocabMap[word]) vocabMap[word] = Object.keys(vocabMap).length;
    });
    setVocab(vocabMap);

    const headDim = embeddingDim / numHeads;
    const tokenEmbeddings = generateEmbeddings(tokens);

    const w_q = createProjectionMatrix(embeddingDim, headDim);
    const w_k = createProjectionMatrix(embeddingDim, headDim);
    const w_v = createProjectionMatrix(embeddingDim, headDim); // Not used visually but tracked

    const projectedQ = matMul(tokenEmbeddings, w_q);
    const projectedK = matMul(tokenEmbeddings, w_k);
    const projectedV = matMul(tokenEmbeddings, w_v);

    const xposQ = projectedQ.map((vec, pos) =>
      applyXPos(pos, headDim, thetaBase, xposAlpha, vec)
    );
    const xposK = projectedK.map((vec, pos) =>
      applyXPos(pos, headDim, thetaBase, xposAlpha, vec)
    );

    const softmax = (arr) => {
      const max = Math.max(...arr); // for numerical stability
      const exps = arr.map((x) => Math.exp(x - max));
      const sum = exps.reduce((a, b) => a + b, 0);
      return exps.map((x) => x / sum);
    };

    const scores = xposQ.map((qVec, i) =>
      xposK.map((kVec, j) => {
        if (j > i) return '0.00'; // suppress future tokens
        return qVec.reduce((sum, val, idx) => sum + val * kVec[idx], 0) / headDim;
      })
    ).map((row) => softmax(row));


    // const scores = xposQ.map((qVec, i) =>
    //   xposK.map((kVec, j) => {
    //     if (j > i) return '0.00';
    //     const dot = qVec.reduce((sum, val, idx) => sum + val * kVec[idx], 0);
    //     return (dot / headDim).toFixed(2);
    //   })
    // );

    const attentionOutput = scores.map((row, i) =>
      row.reduce((acc, score, j) => {
        const weight = parseFloat(score);
        const valueVec = projectedV[j];
        const weightedVec = valueVec.map((v) => v * weight);
        return acc.map((sum, idx) => sum + weightedVec[idx]);
      }, Array(projectedV[0].length).fill(0))
    );


    setDataLog({
      text,
      vocab: vocabMap,
      embeddingDim,
      numHeads,
      thetaBase,
      xposAlpha,
      projectedQ,
      projectedK,
      scores,
      projectedV,
      attentionOutput,
    });
  }, [text, embeddingDim, numHeads, thetaBase, xposAlpha]);

  return (
    <div style={{ fontFamily: "sans-serif" }}>
      <textarea value={text} onChange={(e) => setText(e.target.value)} />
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
      <label>α (XPos): {xposAlpha.toFixed(2)}</label>
      <input
        type="range"
        min="1.01"
        max="2.0"
        step="0.01"
        value={xposAlpha}
        onChange={(e) => setXposAlpha(parseFloat(e.target.value))}
      />
      <br />

      <table border={1} cellPadding={4}>
        <thead>
          <tr>
            <td></td>
            {tokens.map((word, j) => (
              <td key={`h-${j}`}>{word} {j}</td>
            ))}
          </tr>
        </thead>
        <tbody>
          {tokens.map((word, i) => (
            <tr key={`r-${i}`}>
              <td>{word} {i}</td>
              {dataLog.scores?.[i]?.map((val, j) => (
                <td
                  key={`cell-${i}-${j}`}
                  style={{
                    backgroundColor: `rgba(${r},${g},${b},${Math.min(Math.abs(val), 1)})`,
                    color: Math.abs(val) > 0.7 ? "white" : "black",
                    textAlign: "center",
                  }}
                >
                  {val}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <br />
      <table border={1} cellPadding={4}>
        <thead>
          <tr>
            <td>Token</td>
            {dataLog.projectedV && dataLog.projectedV[0].map((_, i) => (
              <td key={`v-head-${i}`}>Dim {i}</td>
            ))}
          </tr>
        </thead>
        <tbody>
          {tokens.map((word, i) => (
            <tr key={`v-row-${i}`}>
              <td>{word}</td>
              {dataLog.projectedV && dataLog.projectedV[i].map((val, j) => (
                <td key={`v-cell-${i}-${j}`}>{val.toFixed(2)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Debug JSON:</h3>
      <pre style={{ maxHeight: "400px", overflowY: "scroll" }}>
        {JSON.stringify(dataLog, null, 2)}
      </pre>
    </div>
  );
};

export default XPosAttentionDemo;
