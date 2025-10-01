import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  ConnectionLineType,
  Panel,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';
import './FlowEditor.scss';
// 使用 public 文件夾中的 logo
const logo = '/images/logo.svg';

const initialNodes = [
  {
    id: '1',
    type: 'input',
    data: { label: '開始' },
    position: { x: 250, y: 25 },
  },
];

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2' },
  { id: 'e1-3', source: '1', target: '3' },
];

const nodeTypes = {
  custom: CustomNode,
};

function CustomNode({ data, isConnectable }) {
  return (
    <div className="custom-node">
      <div className="custom-node-header">
        <span className="custom-node-icon">📝</span>
        <span className="custom-node-title">{data.label}</span>
      </div>
    </div>
  );
}

const FlowEditorContent = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [nodeName, setNodeName] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [showHoverMenu, setShowHoverMenu] = useState(false);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  const addNode = useCallback(() => {
    if (!nodeName.trim()) return;

    const newNode = {
      id: `${nodes.length + 1}`,
      type: 'custom',
      data: { label: nodeName },
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 300 + 100,
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setNodeName('');
  }, [nodeName, nodes.length, setNodes]);

  const deleteNode = useCallback(() => {
    if (selectedNode) {
      setNodes((nds) => nds.filter((node) => node.id !== selectedNode.id));
      setEdges((eds) => eds.filter((edge) => 
        edge.source !== selectedNode.id && edge.target !== selectedNode.id
      ));
      setSelectedNode(null);
    }
  }, [selectedNode, setNodes, setEdges]);

  const onSave = useCallback(async () => {
    const flowData = {
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.type,
        data: node.data,
        position: node.position,
      })),
      edges: edges.map(edge => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
      })),
    };
    
    const chartName = prompt('請輸入圖表名稱:', '未命名圖表');
    if (!chartName) return;
    
    const chartDescription = prompt('請輸入圖表描述（可選）:', '');
    
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.saveChart({
          name: chartName,
          description: chartDescription,
          data: flowData
        });
        
        if (result.success) {
          alert('圖表保存成功！');
        } else {
          alert('保存失敗: ' + result.error);
        }
      } else {
        console.log('保存圖表數據:', { name: chartName, description: chartDescription, data: flowData });
        alert('圖表已保存（開發模式）');
      }
    } catch (error) {
      alert('保存時發生錯誤: ' + error.message);
    }
  }, [nodes, edges]);

  const onLoad = useCallback(async () => {
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.getCharts();
        if (result.success && result.data.length > 0) {
          const chartNames = result.data.map(chart => `${chart.name} (${new Date(chart.created_at).toLocaleDateString()})`);
          const selectedIndex = prompt(`請選擇要載入的圖表 (0-${result.data.length - 1}):\n${chartNames.map((name, index) => `${index}: ${name}`).join('\n')}`);
          
          if (selectedIndex !== null) {
            const index = parseInt(selectedIndex);
            if (index >= 0 && index < result.data.length) {
              const chart = result.data[index];
              const chartData = JSON.parse(chart.data);
              
              setNodes(chartData.nodes);
              setEdges(chartData.edges);
              alert(`已載入圖表: ${chart.name}`);
            }
          }
        } else {
          alert('沒有找到已保存的圖表');
        }
      } else {
        console.log('載入圖表功能（開發模式）');
        alert('載入功能在開發模式下不可用');
      }
    } catch (error) {
      alert('載入時發生錯誤: ' + error.message);
    }
  }, [setNodes, setEdges]);

  return (
    <div className="flow-editor">
      {/* 左側浮動操作欄 */}
      <div className="floating-sidebar">
        <div className="sidebar-header">
          <img src="/images/setting.svg" alt="setting" className="setting-icon" />
        </div>
        <div className="sidebar-divider"></div>
        
        <div className="sidebar-actions">
          <button className="sidebar-btn">
            <img src="/images/menu-new.svg" alt="new" className="nav-icon" />
          </button>
          <button className="sidebar-btn">
            <img src="/images/menu-open.svg" alt="open" className="nav-icon" />
          </button>
          <button className="sidebar-btn">
            <img src="/images/menu-pdf.svg" alt="pdf" className="nav-icon" />
            <div className="hover-menu-container">
              <div className="hover-menu-list"> 
                <button className="hover-menu-btn">單線圖</button>
              </div>
            </div>
          </button>
          <button className="sidebar-btn">
            <img src="/images/menu-xlsx.svg" alt="xlsx" className="nav-icon" />
            <div className="hover-menu-container">
              <div className="hover-menu-list"> 
                <button className="hover-menu-btn">Hierarchy</button>
                <button className="hover-menu-btn">聚賢料表</button>
                <button className="hover-menu-btn">台積料表</button>
              </div>
            </div>
          </button>
          <button className="sidebar-btn">
            <img src="/images/menu-save.svg" alt="save" className="nav-icon" />
          </button>
        </div>
      </div>

      {/* header */}
      <div className="flow-toolbar">
        <div className="app-logo-header">
          <img src={logo} alt="FlowChart Studio" className="logo-image" />
        </div>
      </div>

      {/* 主體 */}
      <div className="flow-container" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onInit={setReactFlowInstance}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
        >
          <Controls position="bottom-right" />
          {/* <MiniMap /> */}
          <Background variant="dots" gap={12} size={1} />
        </ReactFlow>
      </div>
      {/* 
      {selectedNode && (
        <Panel position="top-right" className="node-panel">
          <h3>選中的節點</h3>
          <p><strong>ID:</strong> {selectedNode.id}</p>
          <p><strong>標籤:</strong> {selectedNode.data.label}</p>
          <p><strong>類型:</strong> {selectedNode.type}</p>
          <button 
            onClick={() => setSelectedNode(null)}
            className="btn btn-sm btn-secondary"
          >
            關閉
          </button>
        </Panel>
      )} */}
    </div>
  );
};

const FlowEditor = () => {
  return (
    <ReactFlowProvider>
      <FlowEditorContent />
    </ReactFlowProvider>
  );
};

export default FlowEditor;
