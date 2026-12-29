import { LoadmoreText, LoadmoreFrame, LoadmoreRetry } from "./primitives/Loadmore.jsx";
import { LoadmoreRoot } from "./primitives/Loadmore.jsx";
import { Divider } from "./Divider.jsx";
import { Icon } from "./Icon.jsx";
import { Loading } from "./Loading.jsx";
function contentNode(content) {
    return typeof content === 'string' || typeof content === 'number' ? (<LoadmoreText className="ui-loadmore-text">{content}</LoadmoreText>) : (content);
}
export function Loadmore(props) {
    return (<LoadmoreRoot {...props} render={({ state, className, style, retry, localeText, errorText, loadingText, finishedText, loading, loadingProps, finished, error, }) => (<LoadmoreFrame className={`ui-loadmore ${state ? `ui-loadmore-${state}` : ''} ${className}`} style={style} bindtap={retry} accessibility-element accessibility-traits={state === 'error' ? 'button' : 'text'} accessibility-label={state === 'error'
                ? localeText('loadmore.retryLabel', { error: errorText })
                : state === 'loading'
                    ? loadingText
                    : state === 'finished'
                        ? finishedText
                        : undefined}>
          {state === 'loading' ? (loading !== undefined ? (contentNode(loading)) : (<>
                <Loading {...loadingProps} className={`ui-loadmore-loading ${loadingProps?.className || ''}`}/>
                <LoadmoreText className="ui-loadmore-text">{loadingText}</LoadmoreText>
              </>)) : state === 'finished' ? (finished !== undefined ? (contentNode(finished)) : (<Divider className="ui-loadmore-divider" label={finishedText}/>)) : state === 'error' ? (error !== undefined ? (contentNode(error)) : (<>
                <LoadmoreText className="ui-loadmore-text">{errorText}</LoadmoreText>
                <LoadmoreRetry className="ui-loadmore-retry">
                  {localeText('common.retry')}
                </LoadmoreRetry>
                <Icon name="refresh" size={16} color="var(--cso-ui-primary)"/>
              </>)) : null}
        </LoadmoreFrame>)}/>);
}
