import React, { Component } from 'react'
import BuilderControl from '../components/ContentBox/BuilderControl'
// import Modal from '../components/Modal/Modal'
import ClientApi from '../api/client'

export default class Edit extends Component {
  constructor (props) {
    super(props)

    this.state = {
      user: undefined,
      openModalClose: false,
    }
  }

  componentDidMount () {
    ClientApi.get('/api/users/me')
      .then((response) => response.json())
      .then((json) => this.setState({ user: json.user }))
      .catch(console.log)
  }

  render () {
    return (
      <>
        {this.state.user && (
          <>
            <BuilderControl
              user={this.state.user}
              doSave={f => this.callSave = f} /* https://stackoverflow.com/questions/37949981/call-child-method-from-parent */
              doPublish={f => this.callPublish = f}
            />

            {/* {this.state.openModalClose && (
              <Modal
                infos={{
                  title: 'Voltar',
                  description:
                    'Deseja voltar? Qualquer alteração que não foi salva será perdida.',
                  buttonsLabels: {
                    cancel: 'Cancelar',
                    confirm: 'Voltar',
                  },
                }}
                handleClickCancel={() => {
                  this.setState({
                    openModalClose: false,
                  })
                }}
                handleClickConfirm={() => { window.top.postMessage('cm-editor/leave', '*') }}
                confirmButtonColor="#FF4842"
              />
            )} */}

              <div className="cm-user">
                {this.state.user?.imageUrl ? <img src={this.state.user?.imageUrl} /> : <p>{this.state.user?.firstName?.[0]}</p>}
              </div>

            <div className="is-ui cm-footer">

              <div className="flex">
                <button type="button" onClick={() => this.callPublish()}>
                  Publicar
                </button>
                <button type="button" onClick={() => this.callSave()}>
                  Salvar
                </button>
              </div>
            </div>
          </>
        )}
      </>
    )
  }
}
