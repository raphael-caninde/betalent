const { createPkgGraph } = require('@pnpm/workspace.pkgs-graph')
const { filterWorkspacePackages, parsePackageSelector } = require('@pnpm/filter-workspace-packages')
const { findWorkspaceDir } = require('@pnpm/find-workspace-dir')
const { findWorkspacePackagesNoCheck } = require('@pnpm/workspace.find-packages')

module.exports = async (lastCommit, isManualTrigger) => {
  const workspaceDir = await findWorkspaceDir(process.cwd())

  let packages = await findWorkspacePackagesNoCheck(workspaceDir)

  if (
    // manual must deploy all packages
    !isManualTrigger &&
    // filter only for changed packages
    process.env.CLICKMAX_ENV === 'staging'
  ) {
    const { graph } = await createPkgGraph(await findWorkspacePackagesNoCheck(workspaceDir))

    const filtered = await filterWorkspacePackages(
      graph,
      [parsePackageSelector(`...[${lastCommit}]`, workspaceDir)],
      { workspaceDir },
    )

    packages = Object.values(filtered.selectedProjectsGraph).map((p) => p.package)
  }

  const output = {
    static: [],
    docker: [],
  }

  for (const pkg of packages) {
    if (!pkg.manifest.config) {
      continue
    }

    const name = pkg.manifest.name

    if (typeof name !== 'string') {
      throw new Error('pkg name is not a string')
    }

    const deployName = name.replace('@clickmax/', '')
    const prettyName = deployName
      .split('-')
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(' ')

    // TODO: Adicionar infos necessárias para deploy com terraform
    const mapped = {
      dir: pkg.rootDirRealPath,
      name: name,
      deploy_name: deployName,
      pretty_name: prettyName,
      public: pkg.manifest.config.public ?? true,
      needEnvs: pkg.manifest.config.needEnvs ?? false,
    }

    // Append prefix for staging and dev environments
    if (process.env.CLICKMAX_ENV !== 'production') {
      mapped.pretty_name += ` (${process.env.CLICKMAX_ENV})`
    }

    switch (pkg.manifest.config.deploy) {
      case 'static':
        output.static.push(mapped)
        break
      case 'docker':
        output.docker.push(mapped)
        break
      default:
        throw new Error(`Unknown deploy type: ${pkg.manifest.config.deploy}`)
    }
  }

  // biome-ignore lint/suspicious/noConsole: para saber quais jobs vao ser iniciados
  console.log({
    static: output.static.map((p) => p.pretty_name),
    docker: output.docker.map((p) => p.pretty_name),
    env: process.env.CLICKMAX_ENV,
    lastCommit,
  })

  return output
}
