import { useState, useEffect } from "react";
const vocabSample = "The cat sat on the mat";
const embeddingDim = 8;
const projDim = 4;
const relBiasSize = 5; // handles distance from -4 to +4

const createMatrix = (rows, cols) =>
  Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => Math.random())
  );

const matMul = (vectors, weights) =>
  vectors.map((vec) =>
    weights[0].map((_, colIdx) =>
      vec.reduce((sum, val, i) => sum + val * weights[i][colIdx], 0)
    )
  );

const RelativeAttentionDemo = () => {
  const [text, setText] = useState(vocabSample);
  const [tokens, setTokens] = useState([]);
  const [attnScores, setAttnScores] = useState([]);
  const [relBiasTable, setRelBiasTable] = useState([]);

  useEffect(() => {
    const words = text.trim().split(" ").filter(Boolean);
    setTokens(words);

    const embeddings = words.map(() =>
      Array.from({ length: embeddingDim }, () => Math.random())
    );

    const w_q = createMatrix(embeddingDim, projDim);
    const w_k = createMatrix(embeddingDim, projDim);
    const w_v = createMatrix(embeddingDim, projDim);

    const q = matMul(embeddings, w_q);
    const k = matMul(embeddings, w_k);
    const v = matMul(embeddings, w_v);

    // Relative position bias table: [-4 to +4] offset
    const relBias = Array.from({ length: relBiasSize * 2 + 1 }, () => Math.random());
    setRelBiasTable(relBias);

    const scores = q.map((qVec, i) =>
      k.map((kVec, j) => {
        const dot = qVec.reduce((sum, val, idx) => sum + val * kVec[idx], 0);
        const relPos = Math.max(-relBiasSize, Math.min(relBiasSize, j - i));
        const bias = relBias[relPos + relBiasSize];
        const total = (dot + bias).toFixed(2);
        return total;
      })
    );

    setAttnScores(scores);
  }, [text]);

  return (
    <div>
      <h2>Relative Position Bias Attention</h2>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} cols={50} />
      <br />
      <table border={1} cellPadding={4}>
        <thead>
          <tr>
            <td></td>
            {tokens.map((tok, j) => (
              <td key={`col-${j}`}>{tok}</td>
            ))}
          </tr>
        </thead>
        <tbody>
          {tokens.map((tok, i) => (
            <tr key={`row-${i}`}>
              <td>{tok}</td>
              {attnScores[i]?.map((score, j) => (
                <td
                  key={`cell-${i}-${j}`}
                  style={{
                    backgroundColor: `rgba(0,0,255,${Math.min(Math.abs(score) / 10, 1)})`,
                    color: Math.abs(score) > 5 ? "white" : "black",
                  }}
                >
                  {score}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Relative Bias Table:</h3>
      <pre>{JSON.stringify(relBiasTable, null, 2)}</pre>
    </div>
  );
};

export default RelativeAttentionDemo;
