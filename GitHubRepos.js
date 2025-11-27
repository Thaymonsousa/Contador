import React, { useState, useEffect } from 'react';
import './GitHubRepos.css';
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";

export default function GitHubRepos() {
    const [username, setUsername] = useState('');
    const [repos, setRepos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [selectedRepo, setSelectedRepo] = useState(null);
    const [path, setPath] = useState("");
    const [items, setItems] = useState([]);
    const [fileContent, setFileContent] = useState(null);
    const [isImage, setIsImage] = useState(false);
    const [repoInfo, setRepoInfo] = useState(null);

    useEffect(() => {
        Prism.highlightAll();
    }, [fileContent]);

    async function handleSearch(e) {
        e.preventDefault();

        const trimmed = username.trim();
        if (!trimmed) {
            setError('Informe um nome de usuário.');
            setRepos([]);
            return;
        }

        setLoading(true);
        setError(null);
        setRepos([]);
        setSelectedRepo(null);
        setItems([]);
        setFileContent(null);

        try {
            const response = await fetch(`https://api.github.com/users/${trimmed}/repos`);

            if (!response.ok) {
                if (response.status === 404) throw new Error('Usuário não encontrado.');
                throw new Error('Erro ao buscar repositórios.');
            }

            const data = await response.json();
            setRepos(data);
        } catch (error) {
            setError(error.message);
            setRepos([]);
        }

        setLoading(false);
    }

    async function fetchRepoContent(repo, subPath = "") {
        setLoading(true);
        setFileContent(null);
        setIsImage(false);

        try {
            const repoDetails = await fetch(`https://api.github.com/repos/${username}/${repo}`);
            const repoJson = await repoDetails.json();
            setRepoInfo(repoJson);

            const response = await fetch(
                `https://api.github.com/repos/${username}/${repo}/contents/${subPath}`
            );

            const data = await response.json();
            setItems(data);
            setPath(subPath);
        } catch (err) {
            console.error("Erro ao buscar conteúdo:", err);
        }

        setLoading(false);
    }

    async function openFile(file) {
        const imageExt = ["png", "jpg", "jpeg", "gif", "webp", "svg"];
        const ext = file.name.split(".").pop().toLowerCase();

        if (imageExt.includes(ext)) {
            setIsImage(true);
            setFileContent(file.download_url);
            return;
        }

        setIsImage(false);
        try {
            const response = await fetch(file.download_url);
            const text = await response.text();
            setFileContent(text);
        } catch (err) {
            console.error("Erro ao abrir arquivo:", err);
        }
    }

    function enterFolder(item) {
        const newPath = path ? `${path}/${item.name}` : item.name;
        fetchRepoContent(selectedRepo, newPath);
    }

    function goBack() {
        if (!path) {
            setSelectedRepo(null);
            return;
        }

        const newPath = path.split("/").slice(0, -1).join("/");
        fetchRepoContent(selectedRepo, newPath);
    }

    return (
        <div className="github">

            <form className="github__form" onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Digite o usuário do GitHub"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="github__input"
                />
                <button className="github__button">Buscar</button>
            </form>

            {loading && <p className="github__loading">Carregando...</p>}
            {error && <p className="github__error">{error}</p>}

            {!loading && !selectedRepo && repos.length > 0 && (
                <ul className="github__list">
                    {repos.map(repo => (
                        <li key={repo.id} className="github__item">
                            <div className="github__item-header">
                                <strong className="github__repo-name">{repo.name}</strong>
                                {repo.language && (
                                    <span className="github__language">{repo.language}</span>
                                )}
                            </div>

                            {repo.description && (
                                <p className="github__description">{repo.description}</p>
                            )}

                            <button
                                className="github__open"
                                onClick={() => {
                                    setSelectedRepo(repo.name);
                                    fetchRepoContent(repo.name);
                                }}
                            >
                                Abrir Repositório
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {selectedRepo && (
                <div className="github__results">

                    <button onClick={goBack} className="github__button">
                        {path ? "Voltar" : "Sair"}
                    </button>

                    {repoInfo && (
                        <div className="repo-header">
                            <h2>{repoInfo.name}</h2>
                            {repoInfo.language && (
                                <span className="github__language">{repoInfo.language}</span>
                            )}
                            {repoInfo.description && (
                                <p className="github__description">{repoInfo.description}</p>
                            )}
                        </div>
                    )}

                    {!fileContent && (
                        <ul className="github__list">
                            {items.map(item => (
                                <li
                                    key={item.path}
                                    className="github__item"
                                    onClick={() => item.type === "dir" ? enterFolder(item) : openFile(item)}
                                >
                                    <strong>{item.type === "dir" ? "📁 " : "📄 "}{item.name}</strong>
                                </li>
                            ))}
                        </ul>
                    )}

                    {fileContent && (
                        <div className="file-viewer">
                            <h3>{isImage ? "Pré-visualização da imagem" : "Conteúdo do arquivo"}</h3>

                            {isImage ? (
                                <img
                                    src={fileContent}
                                    alt="Preview"
                                    style={{ maxWidth: "100%", borderRadius: "10px", border: "1px solid #444" }}
                                />
                            ) : (
                                <pre className="file-code">
                                    <code className="language-javascript">{fileContent}</code>
                                </pre>
                            )}
                        </div>
                    )}

                </div>
            )}

        </div>
    );
}
