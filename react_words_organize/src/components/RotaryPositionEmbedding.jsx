import { useState } from "react";
import { colors } from "../utils/colors";
const { r, g, b } = colors
const RotaryPositionEmbedding = () => {
  const [text, setText] = useState('')
  const [vocab, setVocab] = useState({})
  const [embeddingDim, setEmbeddingDim] = useState(8);
  const [thetaBase, setThetaBase] = useState(10000);


  const handleOnChange = (event) => {
    const text = event.target.value
    setText(text)
    let vocab = {}
    text.split(' ').forEach((word) => {
      if (!Object.keys(vocab).includes(word)) {
        vocab[word] = Object.keys(vocab).length
      }
    })
    setVocab(vocab)
  }


  // };
  const applyRoPE = (position, dim, thetaBase) => {
    const halfDim = dim / 2;
    const angles = Array.from({ length: halfDim }, (_, i) => position * Math.pow(thetaBase, -2 * i / dim));
    const sin = angles.map(Math.sin);
    const cos = angles.map(Math.cos);
    
    // Combine sin and cos into one interleaved vector
    const ropeVal =  cos.map((c, i) => [c, sin[i]]).flat();
    return ropeVal
  };



  return (
    <>
      <br />
      <textarea value={text} onChange={handleOnChange}></textarea>
      <br />
      <br />
      {text}
      <br />
      <br />
      {JSON.stringify(vocab)}
      <br />
      <br />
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

      <br />
      <br />
      <br />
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

      <br />
      <br />
      <table border={1} width={'100%'}>
        <tbody>
          <tr>
            <td></td>
            {text.split(' ').map((word, pos) => <td key={`header-${pos}`}>{word} {pos}</td>)}
          </tr>
          <br/>
          {text.split(' ').map((qWord, qPos) => {
            const qVec = applyRoPE(qPos, embeddingDim, thetaBase);

            return (
              <tr key={`query-${qPos}`}>
                <td>{qWord} {qPos}</td>
                {text.split(' ').map((kWord, kPos) => {
                  const kVec = applyRoPE(kPos, embeddingDim, thetaBase);
                  const dot = qVec.reduce((sum, val, i) => sum + val * kVec[i], 0);
                  const normDot = (dot / embeddingDim).toFixed(2); // Optional normalization

                  return (
                    <td key={`dot-${qPos}-${kPos}`} style={{
                      backgroundColor: `rgba(${r}, ${g}, ${b}, ${Math.min(Math.abs(normDot), 1)})`,
                      color: Math.abs(normDot) > 0.7 ? 'white' : 'black',
                      textAlign: 'center'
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
      <br />
    </>
  )
}

export default RotaryPositionEmbedding