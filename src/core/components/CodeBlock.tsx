import {Highlight, themes} from 'prism-react-renderer';
import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CODE_CHARS_PER_SECOND, CODE_START_FRAME} from '../timing';
import {theme} from '../theme';
import type {CodeSnippet} from '../types';

/** 带打字效果、行号和行高亮的代码窗口 */
export const CodeBlock: React.FC<{code: CodeSnippet}> = ({code}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const content = code.content.replace(/\s+$/, '');
  const typingFrames = Math.max(1, Math.round((content.length / CODE_CHARS_PER_SECOND) * fps));
  const visibleChars = Math.round(
    interpolate(frame, [CODE_START_FRAME, CODE_START_FRAME + typingFrames], [0, content.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const typingDone = visibleChars >= content.length;
  const visible = content.slice(0, visibleChars);

  const highlightOpacity = interpolate(
    frame,
    [CODE_START_FRAME + typingFrames, CODE_START_FRAME + typingFrames + 15],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const cursorVisible = !typingDone || Math.floor(frame / 15) % 2 === 0;
  const totalLines = content.split('\n').length;

  return (
    <div
      style={{
        backgroundColor: theme.panel,
        border: `2px solid ${theme.panelBorder}`,
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '18px 24px',
          borderBottom: `2px solid ${theme.panelBorder}`,
        }}
      >
        {['#ff5f56', '#ffbd2e', '#27c93f'].map((c) => (
          <div key={c} style={{width: 18, height: 18, borderRadius: 9, backgroundColor: c}} />
        ))}
        <div style={{marginLeft: 16, color: theme.muted, fontSize: 24, fontFamily: theme.mono}}>
          {code.fileName ?? code.language}
        </div>
      </div>
      <Highlight theme={themes.nightOwl} code={visible} language={code.language}>
        {({tokens, getLineProps, getTokenProps}) => (
          <pre
            style={{
              margin: 0,
              padding: '28px 0',
              fontFamily: theme.mono,
              fontSize: 34,
              lineHeight: 1.55,
              // 预留全部行的高度，避免打字时窗口跳动
              minHeight: `${totalLines * 1.55 * 34 + 56}px`,
            }}
          >
            {tokens.map((line, i) => {
              const lineProps = getLineProps({line});
              const isHighlighted = code.highlightLines?.includes(i + 1);
              const isLastLine = i === tokens.length - 1;
              return (
                <div
                  key={i}
                  {...lineProps}
                  style={{
                    ...lineProps.style,
                    display: 'flex',
                    padding: '0 32px',
                    backgroundColor: isHighlighted
                      ? theme.highlightLine.replace('0.16', String(0.16 * highlightOpacity))
                      : 'transparent',
                    borderLeft: `6px solid ${
                      isHighlighted && highlightOpacity > 0 ? theme.accent : 'transparent'
                    }`,
                  }}
                >
                  <span style={{width: 60, color: '#4b6479', flexShrink: 0, userSelect: 'none'}}>
                    {i + 1}
                  </span>
                  <span style={{whiteSpace: 'pre'}}>
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({token})} />
                    ))}
                    {isLastLine && cursorVisible ? (
                      <span
                        style={{
                          display: 'inline-block',
                          width: '0.55em',
                          height: '1.1em',
                          marginLeft: 2,
                          verticalAlign: 'text-bottom',
                          backgroundColor: theme.accent,
                        }}
                      />
                    ) : null}
                  </span>
                </div>
              );
            })}
          </pre>
        )}
      </Highlight>
    </div>
  );
};
