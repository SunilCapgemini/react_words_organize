import { useState } from 'react'
import RelativePositionEmbedding from './components/RelativePositionEmbedding'
import RotaryPositionEmbedding from './components/RotaryPositionEmbedding'
import RotaryPositionEmbeddingMultiHead from './components/RotaryPositionEmbeddingMultiHead'
import RotaryPositionEmbeddingXPos from './components/RotaryPositionEmbeddingXPos'
import XPosAttentionDemo from './components/XPosAttentionDemo'
import RelativeAttentionDemo from './components/RelativeAttentionDemo'
import './App.css'
import RoPEDemo from './components/RoPEDemo'

const App = () => {
  const [buttonClicked, setButtonClicked] = useState('')
  return (
    <div className="container">
      <div className='left-menu'>
        <button onClick={() => setButtonClicked('relative-position-embedding')}>Relative Position Embedding</button>
        <button onClick={() => setButtonClicked('rotary-position-embedding')}>Rotary Position Embedding</button>
        <button onClick={() => setButtonClicked('rotary-position-embedding-multi-head')}>Rotary Position Multi Head Embedding</button>
        <button onClick={() => setButtonClicked('rotary-position-embedding-xpos')}>Rotary Position XPos Embedding</button>
        <button onClick={() => setButtonClicked('xpos-attention-demo')}>XPos Attention Demo</button>
        <button onClick={() => setButtonClicked('relative-attention-demo')}>Relative Attention Demo</button>
        <button onClick={() => setButtonClicked('rope-demo')}>RoPE Demo</button>
      </div>
      <div className='content'>
        {((routeConfig) => {
          if(routeConfig.map(item=>item?.buttonClicked).includes(buttonClicked)) {
            const component = routeConfig.find(item=>item?.buttonClicked===buttonClicked).component
            return component
          }
          return null
        })([{
          buttonClicked: 'relative-position-embedding',
          component: <>
            <h1>Relative Position Embedding</h1>
            <RelativePositionEmbedding />
          </>
        },{
          buttonClicked: 'rotary-position-embedding',
          component: <>
            <h1>Rotary Position Embedding</h1>
            <RotaryPositionEmbedding />
          </>
        },{
          buttonClicked: 'rotary-position-embedding-multi-head',
          component: <>
            <h1>Rotary Position Embedding Multi Head</h1>
            <RotaryPositionEmbeddingMultiHead />
          </>
        },{
          buttonClicked: 'rotary-position-embedding-xpos',
          component: <>
            <h1>Rotary Position Embedding XPos</h1>
            <RotaryPositionEmbeddingXPos />
          </>
        },{
          buttonClicked: 'xpos-attention-demo',
          component: <>
            <h1>XPos Attention Demo</h1>
            <XPosAttentionDemo />
          </>
        },{
          buttonClicked: 'relative-attention-demo',
          component: <>
            <h1>Relative Attention Demo</h1>
            <RelativeAttentionDemo />
            </>
        },{
          buttonClicked: 'rope-demo',
          component: <>
            <h1>RoPE Demo</h1>
            <RoPEDemo />
          </>
        }])}
      </div>
    </div>
  )
}

export default App
