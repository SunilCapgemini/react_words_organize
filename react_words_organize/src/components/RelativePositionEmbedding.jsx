import { useState } from "react";
const { r, g, b } = { r: 0, g: 0, b: 0 };
const RelativePositionEmbedding = () => {
  const [text, setText] = useState('')
  const [vocab, setVocab] = useState({})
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

  const getSoftmaxWeights = (positions) => {
    const exp = positions.map((v) => Math.exp(-Math.abs(v)));
    const sum = exp.reduce((a, b) => a + b, 0);
    return exp.map((v) => (v / sum).toFixed(2));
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
      <table border={1} width={'100%'}>
        <tbody>
          <tr>
            <td></td>
            {text.split(' ').map((word, pos) => <td key={`header-${pos}`}>{word} {pos}</td>)}
          </tr>

          {text.split(' ').map((xword, xpos) => <tr key={'dim' + xpos}>
            <td style={{ display: 'flex', justifyContent: 'space-around' }}><div>{xword}</div><div>
              {xpos}</div> </td>
            {text.split(' ').map((yword, ypos) =>
              <td>{ypos - xpos}</td>)}
          </tr>)}

        </tbody>
      </table>
      <br />

      <table border={1} width={'100%'}>
        <tbody>
          <tr>
            <td></td>
            {text.split(' ').map((word, pos) => <td key={`header-${pos}`}>{word} {pos}</td>)}
          </tr>

          {text.split(' ').map((xword, xpos) => {
            const rel = text.split(' ').map((_, ypos) => ypos - xpos);
            const weights = getSoftmaxWeights(rel);
            return (
              <tr key={xpos}>
                <td>{xword} {xpos}</td>
                {weights.map((w, idx) => <td style={{
                  backgroundColor: `rgba(${r}, ${g}, ${b}, ${w})`,
                  color: w > 0.7 ? 'white' : 'black',
                  textAlign: 'center'
                }} key={idx}>{w}</td>)}
              </tr>
            );
          })}

        </tbody>
      </table>
      <br />
      <br />
      <div style={{
        display: 'flex',
        gap: '4px',
        alignItems: 'center',
        marginBottom: '8px',
      }}>
        <span>Weight:</span>
        {Array.from({ length: 10 }, (_, i) => i / 9).map((val, idx) => (
          <div key={idx} style={{
            width: '20px',
            height: '20px',
            backgroundColor: `rgba(${r}, ${g}, ${b}, ${val})`,
            border: '1px solid #ccc'
          }} />
        ))}
        <span style={{ marginLeft: '4px' }}>Low → High</span>
      </div>

    </>
  )
}
export default RelativePositionEmbedding