import { useState, useEffect } from "react";
import { colors } from "../utils/colors";
const { r, g, b } = colors;

const RotaryPositionEmbeddingMultiHead = () => {
  const [showRopeData, setShowRopeData] = useState(false);
  const [ropeData, setRopeData] = useState({});

  const [text, setText] = useState("");
  const [vocab, setVocab] = useState({});
  const [embeddingDim, setEmbeddingDim] = useState(8);
  const [thetaBase, setThetaBase] = useState(10000);
  const [numHeads, setNumHeads] = useState(4);

  const handleOnChange = (event) => {
    const inputText = event.target.value;
    setText(inputText);
    const newVocab = {};
    inputText.split(" ").forEach((word) => {
      if (!newVocab[word]) {
        newVocab[word] = Object.keys(newVocab).length;
      }
    });
    setVocab(newVocab);
  };

  const applyRoPE = (position, dim, thetaBase) => {
    const halfDim = dim / 2;
    const angles = Array.from(
      { length: halfDim },
      (_, i) => position * Math.pow(thetaBase, -2 * i / dim)
    );
    const sin = angles.map(Math.sin);
    const cos = angles.map(Math.cos);
    return cos.map((c, i) => [c, sin[i]]).flat();
  };

  const applyMultiHeadRoPE = (position, dim, numHeads, thetaBase) => {
    const headDim = dim / numHeads;
    return Array.from({ length: numHeads }, (_, headIdx) =>
      applyRoPE(position, headDim, thetaBase * Math.pow(2, headIdx))
    );
  };
  

  useEffect(() => {
    const textWords = text.trim().split(" ").filter((w) => w !== "");
    const data = {
      text,
      vocab,
      embeddingDim,
      thetaBase,
      numHeads,
      positions: {},
    };

    textWords.forEach((word, pos) => {
      const headEmbeddings = applyMultiHeadRoPE(pos, embeddingDim, numHeads, thetaBase);
      data.positions[pos] = {
        word,
        position: pos,
        ropeVectors: headEmbeddings,
      };
    });

    setRopeData(data);
  }, [text, vocab, embeddingDim, thetaBase, numHeads]);

  const textWords = text.trim().split(" ").filter((w) => w !== "");

  return (
    <>
      <textarea value={text} onChange={handleOnChange}></textarea> &nbsp; <button onClick={() => setShowRopeData(!showRopeData)}>Show Rope Data</button>
      <br />
      {showRopeData && <pre>{JSON.stringify(ropeData, null, 2)}</pre>}
      <div>Vocabulary: {JSON.stringify(vocab)}</div>
      <div>
        <label>Embedding Dimension: {embeddingDim}</label>
        <input
          type="range"
          min="2"
          max="32"
          step="2"
          value={embeddingDim}
          onChange={(e) => setEmbeddingDim(parseInt(e.target.value))}
        />
      </div>
      <div>
        <label>θ Base: {thetaBase}</label>
        <input
          type="range"
          min="10"
          max="100000"
          step="10"
          value={thetaBase}
          onChange={(e) => setThetaBase(parseInt(e.target.value))}
        />
      </div>
      <div>
        <label>Heads: {numHeads}</label>
        <input
          type="range"
          min="1"
          max={embeddingDim}
          step="1"
          value={numHeads}
          onChange={(e) => setNumHeads(parseInt(e.target.value))}
        />
      </div>
      <br />

      {Array.from({ length: numHeads }, (_, headIdx) => (
        <table key={`table-${headIdx}`} border={1} width="100%">
          <caption>Head {headIdx + 1}</caption>
          <tbody>
            <tr>
              <td></td>
              {textWords.map((word, pos) => (
                <td key={`header-${pos}`}>{word} {pos}</td>
              ))}
            </tr>
            {textWords.map((qWord, qPos) => {
              const qVecs = applyMultiHeadRoPE(qPos, embeddingDim, numHeads, thetaBase);
              return (
                <tr key={`query-${qPos}`}>
                  <td>{qWord} {qPos}</td>
                  {textWords.map((_, kPos) => {
                    const kVecs = applyMultiHeadRoPE(kPos, embeddingDim, numHeads, thetaBase);
                    const qVec = qVecs[headIdx];
                    const kVec = kVecs[headIdx];
                    const dot = qVec.reduce((sum, val, i) => sum + val * kVec[i], 0);
                    const normDot = (dot / (embeddingDim / numHeads)).toFixed(2);

                    return (
                      <td key={`dot-${qPos}-${kPos}`} style={{
                        backgroundColor: `rgba(${r}, ${g}, ${b}, ${Math.min(Math.abs(normDot), 1)})`,
                        color: Math.abs(normDot) > 0.7 ? 'white' : 'black',
                        textAlign: 'center',
                      }}>
                        {normDot}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      ))}
    </>
  );
};

export default RotaryPositionEmbeddingMultiHead;
