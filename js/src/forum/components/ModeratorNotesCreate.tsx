import Form from 'flarum/common/components/Form';
import app from 'flarum/forum/app';
import { IFormModalAttrs } from 'flarum/common/components/FormModal';
import FormModal from 'flarum/common/components/FormModal';
import Button from 'flarum/common/components/Button';
import username from 'flarum/common/helpers/username';
import Stream from 'flarum/common/utils/Stream';
import withAttr from 'flarum/common/utils/withAttr';
import type Mithril from 'mithril';
import User from 'flarum/common/models/User';

export interface ModeratorNotesCreateAttrs extends IFormModalAttrs {
  user?: User;
  callback?: () => void;
}

export default class ModeratorNotesCreate extends FormModal<ModeratorNotesCreateAttrs> {
  noteContent: Stream<string>;
  user?: User;

  oninit(vnode: Mithril.Vnode<ModeratorNotesCreateAttrs>) {
    super.oninit(vnode);

    this.user = this.attrs.user;
    this.noteContent = Stream('');
  }

  className() {
    return 'ModeratorNotesCreateModal Modal--large';
  }

  title() {
    return app.translator.trans('fof-moderator-notes.forum.moderatorNotes.create-heading');
  }

  content() {
    return (
      <>
        <div className="Modal-body">
          <Form className="Form--centered">
            <div className="Form-group">
              <div>
                <label>
                  {app.translator.trans('fof-moderator-notes.forum.moderatorNotes.input_heading', {
                    username: username(this.user),
                  })}
                  <textarea className="FormControl" value={this.noteContent()} oninput={withAttr('value', this.noteContent)} rows="6" />
                </label>
              </div>
            </div>
          </Form>
        </div>
        <div className="Modal-footer">
          <div className="Form-group Form-controls">
            <Button className="Button" onclick={() => this.hide()}>
              {app.translator.trans('fof-moderator-notes.forum.moderatorNotes.cancel_button')}
            </Button>
            <Button className="Button Button--primary" type="submit" loading={this.loading}>
              {app.translator.trans('fof-moderator-notes.forum.moderatorNotes.submit_button')}
            </Button>
          </div>
        </div>
      </>
    );
  }

  onsubmit(e: Event) {
    e.preventDefault();

    this.loading = true;

    app.store
      .createRecord('moderatorNote')
      .save(
        {
          userId: this.user?.id(),
          note: this.noteContent(),
        },
        { errorHandler: this.onerror.bind(this) }
      )
      .then(this.hide.bind(this))
      .then(this.attrs.callback)
      .catch(() => {})
      .then(this.loaded.bind(this));
  }

  onerror(error: any) {
    if (error.status === 422) {
      error.alert.attrs = app.translator.trans('fof-moderator-notes.forum.no_content_given');
    }

    super.onerror(error);
  }
}
