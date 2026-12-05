import { useState } from '@wordpress/element';
import { Icon, dragHandle } from '@wordpress/icons';
import { __ } from '@wordpress/i18n';

// Elements on a line, sorted by priority, drag to reorder. Barcode and
// empty lines get a notice instead — native HTML5 drag-and-drop, no
// library, same as the other ScanWay apps. `lineElements` entries are
// { element, priority, standard, key | fieldIndex } and get passed back
// to reorderElements along with drag/drop indexes.
const TemplateLineOrderContainer = ( {
  barcode,
  lineElements,
  reorderElements,
} ) => {
  const [ dragIndex, setDragIndex ] = useState( null );
  const [ dropIndex, setDropIndex ] = useState( null );

  if ( barcode ) {
    return (
      <div className="scanway-line-notice scanway-line-notice--info">
        <h4>{ __( 'Barcode Line', 'scanway-for-woocommerce' ) }</h4>
        <p>
          { __(
            'Only the barcode appears on barcode lines. Text elements on this line will not appear.',
            'scanway-for-woocommerce'
          ) }
        </p>
      </div>
    );
  }

  if ( lineElements.length === 0 ) {
    return (
      <div className="scanway-line-notice scanway-line-notice--warning">
        <h4>{ __( 'Empty Line', 'scanway-for-woocommerce' ) }</h4>
        <p>
          { __(
            'No text elements selected for this line. Enable an element and select this line number from its dropdown in the "Label Parts" section to add to this line.',
            'scanway-for-woocommerce'
          ) }
        </p>
      </div>
    );
  }

  return (
    <div>
      { lineElements.map( ( element, index ) => (
        <div
          id={ `line-element-${ element.priority }` }
          key={ element.element }
          className={ `scanway-template-line-row${
            dropIndex === index && dragIndex !== index
              ? ' scanway-drag-over'
              : ''
          }` }
          draggable
          onDragStart={ ( e ) => {
            e.dataTransfer.setData( 'text/plain', index );
            e.dataTransfer.effectAllowed = 'move';
            setDragIndex( index );
          } }
          onDragOver={ ( e ) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            setDropIndex( index );
          } }
          onDragLeave={ () => setDropIndex( null ) }
          onDrop={ ( e ) => {
            e.preventDefault();
            reorderElements( dragIndex, index, lineElements );
            setDragIndex( null );
            setDropIndex( null );
          } }
          onDragEnd={ () => {
            setDragIndex( null );
            setDropIndex( null );
          } }
        >
          <span className="scanway-drag-handle">
            <Icon icon={ dragHandle } size={ 18 } />
          </span>
          <span className="scanway-template-line-element">
            { element.element }
          </span>
        </div>
      ) ) }
    </div>
  );
};

export default TemplateLineOrderContainer;
